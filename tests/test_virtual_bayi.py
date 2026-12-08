"""Sanal bayi (canlı kumarbaz defteri): günü kurma, yerleştirme, sonuçlandırma, rapor (sentetik DB)."""
import json
import sqlite3

import pytest

from ganyan import kumarbaz_personas as kp
from scripts import run_virtual_bayi as vb


def _main_db():
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE races (race_id TEXT PRIMARY KEY, date TEXT, city TEXT, race_no INT,
                             post_time TEXT, status TEXT, breed TEXT, distance INT, surface TEXT, cls TEXT);
        CREATE TABLE runners (race_id TEXT, prog_no INT, horse_key TEXT, finish INT, ganyan REAL,
                               scratched INT DEFAULT 0, name TEXT);
        CREATE TABLE agf_snapshots (race_id TEXT, prog_no INT, captured_at TEXT, agf_pct REAL, ganyan_live REAL);
        CREATE TABLE bets (race_id TEXT, bet TEXT, combo TEXT, payout REAL);
        CREATE TABLE altili (date TEXT, city TEXT, which INT, start_race INT, end_race INT,
                              legs TEXT, payout REAL, PRIMARY KEY(date, city, which));
        """
    )
    return conn


def _add_race(conn, rid, date, city, no, post_time, status, runners):
    """runners: [(prog_no, horse_key, finish, ganyan, scratched)]."""
    conn.execute("INSERT INTO races (race_id, date, city, race_no, post_time, status) VALUES (?,?,?,?,?,?)",
                 (rid, date, city, no, post_time, status))
    for pno, hk, finish, ganyan, scr in runners:
        conn.execute("INSERT INTO runners (race_id, prog_no, horse_key, finish, ganyan, scratched) VALUES (?,?,?,?,?,?)",
                     (rid, pno, hk, finish, ganyan, scr))
    conn.commit()


def _add_snap(conn, rid, pno, captured_at, agf_pct, ganyan_live):
    conn.execute("INSERT INTO agf_snapshots VALUES (?,?,?,?,?)", (rid, pno, captured_at, agf_pct, ganyan_live))
    conn.commit()


def _pred_db(rows):
    """rows: [(race_id, prog_no, model_version, p_win)]."""
    conn = sqlite3.connect(":memory:")
    from scripts.forward_v5 import PREDICTIONS_V5_SQL
    conn.execute(PREDICTIONS_V5_SQL)
    for r in rows:
        conn.execute(
            "INSERT INTO predictions_v5 (race_id, prog_no, model_version, created_at, minutes_to_post, "
            "p_win, agf_used, s_cov, g_cov) VALUES (?,?,?,?,?,?,?,?,?)",
            (r[0], r[1], r[2], "2026-01-01T10:00:00", 5.0, r[3], None, 1.0, 1.0),
        )
    conn.commit()
    return conn


def test_build_day_hasp_requires_full_prediction_coverage():
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "result",
               [(1, "h1", 1, 3.0, 0), (2, "h2", 2, 5.0, 0), (3, "h3", 3, 9.0, 0)])
    _add_snap(main, "2026-01-01_Adana_1", 1, "t1", 50.0, 2.8)
    _add_snap(main, "2026-01-01_Adana_1", 2, "t1", 30.0, 4.5)
    _add_snap(main, "2026-01-01_Adana_1", 3, "t1", 20.0, 8.0)
    pred = _pred_db([("2026-01-01_Adana_1", 1, "v10_hlb", 0.5), ("2026-01-01_Adana_1", 2, "v10_hlb", 0.3)])
    day = vb.build_day(main, pred, "2026-01-01", "v10_hlb", snap_which="max")
    assert len(day) == 1
    assert day[0].hasp is False   # horse 3'ün tahmini yok -> koşunun tamamı hasp=False


def test_degerci_picks_value_horse_and_temkinli_picks_favorite():
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "result",
               [(1, "h1", 1, 3.0, 0), (2, "h2", 2, 5.0, 0), (3, "h3", 3, 9.0, 0)])
    for pno, agf, gl in ((1, 60.0, 3.0), (2, 25.0, 5.0), (3, 15.0, 9.0)):
        _add_snap(main, "2026-01-01_Adana_1", pno, "t1", agf, gl)
    # at 3'ün modeli AGF payından çok daha iyimser (p=0.40 vs agf payı 0.15): Değerci kriterini sağlar
    pred = _pred_db([
        ("2026-01-01_Adana_1", 1, "v10_hlb", 0.45),
        ("2026-01-01_Adana_1", 2, "v10_hlb", 0.15),
        ("2026-01-01_Adana_1", 3, "v10_hlb", 0.40),
    ])
    day = vb.build_day(main, pred, "2026-01-01", "v10_hlb", snap_which="max")
    assert day[0].hasp is True

    temkinli = kp.p_temkinli(day)
    assert [p.combo for p in temkinli] == [(1,)]   # en düşük canlı oran (3.0) -> at 1

    degerci = kp.p_degerci(day)
    assert [p.combo for p in degerci] == [(3,)]   # p=0.40 >= 1.5 * agfp(0.15)=0.225 ve p>=0.08


def test_favorite_pick_ignores_horses_without_odds():
    """Oranı henüz oluşmamış at (NaN) favori sayılmaz; en kısa oranlı at seçilir."""
    nan = float("nan")
    day = [kp.DayRace("2026-01-01_Adana_1", [1, 2, 3], [nan] * 3, [nan] * 3, [nan, 6.0, 2.0]),
           kp.DayRace("2026-01-01_Adana_2", [1, 2, 3], [nan] * 3, [nan] * 3, [1.5, 4.0, nan])]
    assert [p.combo for p in kp.p_temkinli(day)] == [(3,), (1,)]
    assert [p.combo for p in kp.p_bitik(day)] == [(3,), (1,)]


def test_morning_favorite_comes_from_agf_not_thin_ganyan_pool():
    """Sabah ganyan havuzu neredeyse boş: AGF'si %2 olan at en kısa oranlı görünebilir, favori AGF'den okunur."""
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "result",
               [(1, "h1", 2, 9.0, 0), (2, "h2", 1, 1.4, 0), (3, "h3", 3, 5.0, 0)])
    for pno, agf, gl in ((1, 2.0, 1.15), (2, 75.0, 31.5), (3, 23.0, None)):
        _add_snap(main, "2026-01-01_Adana_1", pno, "t1", agf, gl)
    morning = vb.build_day(main, _pred_db([]), "2026-01-01", "v10_hlb", snap_which="min")
    assert [p.combo for p in kp.p_temkinli(morning)] == [(2,)]
    assert [p.combo for p in kp.p_bitik(morning)] == [(2,)]
    closing = vb.build_day(main, _pred_db([]), "2026-01-01", "v10_hlb", snap_which="max")
    assert [p.combo for p in kp.p_temkinli(closing)] == [(1,)]   # gün içi izler canlı oranı kullanmaya devam eder


def test_small_field_does_not_crash_ikili_sirali_uclu_selectors():
    """2 atlık bir koşuda üçlü/ikili/sıralı seçiciler çökmemeli (m=2,3 ama n=2)."""
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "result",
               [(1, "h1", 1, 3.0, 0), (2, "h2", 2, 5.0, 0)])
    _add_snap(main, "2026-01-01_Adana_1", 1, "t1", 60.0, 3.0)
    _add_snap(main, "2026-01-01_Adana_1", 2, "t1", 40.0, 5.0)
    pred = _pred_db([("2026-01-01_Adana_1", 1, "v10_hlb", 0.6), ("2026-01-01_Adana_1", 2, "v10_hlb", 0.4)])
    day = vb.build_day(main, pred, "2026-01-01", "v10_hlb", snap_which="max")
    assert kp.p_uclu(day) == []          # 3 at gerekir, saha 2 -> boş (çökmeden)
    assert len(kp.p_ikili(day)) == 1      # 2 at yeterli
    assert len(kp.p_sirali(day)) == 1


def test_place_is_idempotent_insert_or_ignore():
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "result",
               [(1, "h1", 1, 3.0, 0), (2, "h2", 2, 5.0, 0)])
    _add_snap(main, "2026-01-01_Adana_1", 1, "t1", 60.0, 3.0)
    _add_snap(main, "2026-01-01_Adana_1", 2, "t1", 40.0, 5.0)
    pred = _pred_db([("2026-01-01_Adana_1", 1, "v10_hlb", 0.6), ("2026-01-01_Adana_1", 2, "v10_hlb", 0.4)])
    day = vb.build_day(main, pred, "2026-01-01", "v10_hlb", snap_which="max")

    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)
    picks = kp.p_temkinli(day)
    n1 = vb._insert_picks(state, "A_kapanis_v10", picks, "2026-01-01T09:00:00", replace=False)
    n2 = vb._insert_picks(state, "A_kapanis_v10", picks, "2026-01-01T10:00:00", replace=False)
    assert n1 == 1
    assert n2 == 0   # ikinci çağrı aynı (track, persona, race, bet_type) üzerine yazmaz
    rows = state.execute("SELECT COUNT(*) FROM vb_bets").fetchone()[0]
    assert rows == 1


def test_settle_ganyan_win_loss_and_scratched_void():
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "result",
               [(1, "h1", 1, 4.0, 0), (2, "h2", 2, 6.0, 0), (3, "h3", None, None, 1)])
    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)
    for pno in (1, 2, 3):
        state.execute(
            "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) "
            "VALUES ('A_kapanis_v10', ?, '2026-01-01_Adana_1', 'ganyan', ?, 50.0, 't0')",
            (f"persona{pno}", json.dumps([pno])),
        )
    state.commit()
    rows = state.execute("SELECT id, bet_type, race_id, combo, stake_tl FROM vb_bets WHERE settled = 0").fetchall()
    for bet_id, bet_type, race_id, combo_json, stake in rows:
        combo = json.loads(combo_json)
        res = vb._settle_one(main, bet_type, race_id, combo)
        if res == "void":
            state.execute("UPDATE vb_bets SET settled=1, win=NULL, payout_tl=NULL WHERE id=?", (bet_id,))
        else:
            win, odds_ret = res
            payout = stake * odds_ret if win else 0.0
            state.execute("UPDATE vb_bets SET settled=1, win=?, payout_tl=? WHERE id=?", (int(win), payout, bet_id))
    state.commit()

    got = {r[0]: (r[1], r[2]) for r in state.execute("SELECT persona, win, payout_tl FROM vb_bets")}
    assert got["persona1"] == (1, pytest.approx(200.0))   # kazandı: 50 * 4.0
    assert got["persona2"] == (0, pytest.approx(0.0))     # kaybetti
    assert got["persona3"] == (None, None)                # çekildi -> boş


def test_settle_plase_not_offered_is_void_and_offered_pays():
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "result",
               [(1, "h1", 1, 4.0, 0), (2, "h2", 2, 6.0, 0)])
    _add_race(main, "2026-01-01_Adana_2", "2026-01-01", "Adana", 2, "12:30", "result",
               [(1, "h3", 1, 4.0, 0), (2, "h4", 2, 6.0, 0)])
    main.execute("INSERT INTO bets VALUES ('2026-01-01_Adana_2', 'PLASE', '1', 1.8)")
    main.commit()

    assert vb._settle_one(main, "plase", "2026-01-01_Adana_1", [1]) == "void"
    win, odds_ret = vb._settle_one(main, "plase", "2026-01-01_Adana_2", [1])
    assert win is True
    assert odds_ret == pytest.approx(1.8)


def test_settle_cifte_matches_adjacent_leg():
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "result",
               [(1, "h1", 1, 4.0, 0), (2, "h2", 2, 6.0, 0)])
    _add_race(main, "2026-01-01_Adana_2", "2026-01-01", "Adana", 2, "12:30", "result",
               [(1, "h3", 1, 4.0, 0), (2, "h4", 2, 6.0, 0)])
    main.execute("INSERT INTO bets VALUES ('2026-01-01_Adana_2', '1. ÇİFTE', '1/1', 15.0)")
    main.commit()

    win, odds_ret = vb._settle_one(main, "cifte", "2026-01-01_Adana_1|2026-01-01_Adana_2", [1, 1])
    assert win is True
    assert odds_ret == pytest.approx(15.0)

    win2, odds2 = vb._settle_one(main, "cifte", "2026-01-01_Adana_1|2026-01-01_Adana_2", [2, 1])
    assert win2 is False
    assert odds2 == 0.0


def test_report_computes_bankroll_from_settled_bets(tmp_path):
    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)
    state.executescript(
        """
        INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at, settled, win, payout_tl)
        VALUES ('A_kapanis_v10', 'Değerci Deniz', 'r1', 'ganyan', '[1]', 50.0, 't0', 1, 1, 300.0);
        INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at, settled, win, payout_tl)
        VALUES ('A_kapanis_v10', 'Değerci Deniz', 'r2', 'ganyan', '[1]', 50.0, 't1', 1, 0, 0.0);
        INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at, settled)
        VALUES ('A_kapanis_v10', 'Değerci Deniz', 'r3', 'ganyan', '[1]', 50.0, 't2', 0);
        """
    )
    state.commit()
    led = vb._ledger(state, "A_kapanis_v10", "Değerci Deniz")
    assert led["bank"] == pytest.approx(kp.BANK0 + (300.0 - 50.0) + (0.0 - 50.0))
    assert led["n_settled"] == 2
    assert led["n_hit"] == 1
    assert led["n_pending"] == 1


def _seq_setup(persona, races, p=0.4, agf=0.2):
    """races: [(race_no, post_time, status, win)] — tek koşucu (prog 1) ile, ganyan 4,0."""
    main = _main_db()
    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)
    for no, post, status, win in races:
        rid = f"2026-01-01_Adana_{no}"
        _add_race(main, rid, "2026-01-01", "Adana", no, post, status,
                   [(1, f"h{no}", 1 if win else 2, 4.0, 0)])
        state.execute(
            "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, p_model, p_agf, placed_at) "
            "VALUES ('A_kapanis_v10', ?, ?, 'ganyan', '[1]', 50.0, ?, ?, 't0')",
            (persona, rid, p, agf),
        )
    state.commit()
    return main, state


def test_bitik_doubles_after_loss_and_resets_after_win():
    main, state = _seq_setup("Bitik Bilal", [(1, "12:00", "result", False), (2, "12:30", "result", False),
                                             (3, "13:00", "result", True), (4, "13:30", "result", False)])
    vb._replay_sequential(main, state)
    stakes = [r[0] for r in state.execute("SELECT stake_tl FROM vb_bets ORDER BY race_id")]
    assert stakes == [50.0, 100.0, 200.0, 50.0]            # kayıp, kayıp, kazanç(200 TL, 4,0 oran), seri sıfırlanır
    led = vb._ledger(state, "A_kapanis_v10", "Bitik Bilal")
    assert led["bank"] == pytest.approx(kp.BANK0 - 50 - 100 + (200 * 4.0 - 200) - 50)


def test_bitik_stops_at_first_unsettled_race_so_stake_never_uses_unknown_result():
    main, state = _seq_setup("Bitik Bilal", [(1, "12:00", "result", False), (2, "12:30", "scheduled", False),
                                             (3, "13:00", "result", True)])
    vb._replay_sequential(main, state)
    rows = state.execute("SELECT settled FROM vb_bets ORDER BY race_id").fetchall()
    assert rows == [(1,), (0,), (0,)]                       # 3. koşu 2.'nin sonucu bilinmeden çözülmez


def test_cancelled_race_is_void_and_does_not_block_or_change_streak():
    main, state = _seq_setup("Bitik Bilal", [(1, "12:00", "result", False), (2, "12:30", "cancelled", False),
                                             (3, "13:00", "result", False)])
    vb._replay_sequential(main, state)
    stakes_win = state.execute("SELECT stake_tl, win FROM vb_bets ORDER BY race_id").fetchall()
    assert stakes_win[1][1] is None
    assert stakes_win[2][0] == 100.0                         # iptal seriyi bozmaz: 1 kayıp -> 100 TL


def test_selin_kelly_stake_cap_and_skip_when_no_edge():
    # p=0,4, agf=0,2: bhat=3,5; edge=0,4*3,5-1=0,4; f=min(0,25*0,4/2,5=0,04; 0,02)=0,02 -> 200 TL (kasa 10.000)
    main, state = _seq_setup("Stratejik Selin", [(1, "12:00", "result", False)])
    vb._replay_sequential(main, state)
    assert state.execute("SELECT stake_tl, win FROM vb_bets").fetchone() == (pytest.approx(200.0), 0)
    # p AGF payının altında -> avantaj yok -> oynanmaz (boş)
    main, state = _seq_setup("Stratejik Selin", [(1, "12:00", "result", True)], p=0.1, agf=0.2)
    vb._replay_sequential(main, state)
    assert state.execute("SELECT settled, win, stake_tl FROM vb_bets").fetchone() == (1, None, 0.0)


def test_selin_daily_cap_is_8_percent_of_day_open_bank():
    # Her bahis kasanın %2'si (kasa kayıpla düşer: 200, 196, ...); toplam günün açılış kasasının %8'ini (800 TL) aşamaz
    main, state = _seq_setup("Stratejik Selin", [(i, f"1{i}:00", "result", False) for i in range(1, 6)])
    vb._replay_sequential(main, state)
    stakes = [r[0] for r in state.execute("SELECT stake_tl FROM vb_bets ORDER BY race_id")]
    assert stakes[:4] == pytest.approx([200.0, 196.0, 192.08, 188.2384])
    assert stakes[4] == pytest.approx(800.0 - sum(stakes[:4]))   # 5. bahis sınırın kalanına kırpılır
    assert sum(stakes) == pytest.approx(800.0)


def test_settle_leaves_flat_personas_untouched_by_replay():
    main, state = _seq_setup("Değerci Deniz", [(1, "12:00", "result", True)])
    vb._replay_sequential(main, state)
    assert state.execute("SELECT settled, stake_tl FROM vb_bets").fetchone() == (0, 50.0)


def test_every_persona_labels_its_own_picks():
    """Selin, Değerci'nin seçicisini kullanır ama bahisleri kendi adıyla yazılmalı (aksi halde benzersiz indeks onları eler)."""
    main = _main_db()
    _add_race(main, "2026-01-01_Adana_1", "2026-01-01", "Adana", 1, "12:00", "scheduled",
               [(1, "h1", None, None, 0), (2, "h2", None, None, 0), (3, "h3", None, None, 0)])
    for pno, agf, gl in ((1, 70.0, 1.4), (2, 20.0, 5.0), (3, 10.0, 10.0)):
        _add_snap(main, "2026-01-01_Adana_1", pno, "t1", agf, gl)
    pred = _pred_db([("2026-01-01_Adana_1", 1, "v10_hlb", 0.3), ("2026-01-01_Adana_1", 2, "v10_hlb", 0.5),
                     ("2026-01-01_Adana_1", 3, "v10_hlb", 0.2)])
    day = vb.build_day(main, pred, "2026-01-01", "v10_hlb", snap_which="max")
    for name, _kind, fn, _bt in kp.PERSONAS:
        assert all(pk.persona == name for pk in fn(day)), name
    assert kp.PERSONAS[5][0] == "Stratejik Selin" and len(kp.PERSONAS[5][2](day)) == 1


def test_place_b_runs_once_per_day(tmp_path, monkeypatch, capsys):
    from types import SimpleNamespace
    state_path = tmp_path / "state.db"
    state = sqlite3.connect(str(state_path))
    vb.ensure_schema(state)
    state.execute(
        "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) "
        "VALUES ('B_sabah_fund06', 'Çifte Çağla', '2026-01-01_Adana_1|2026-01-01_Adana_2', 'cifte', '[1,1]', 50.0, 't0')"
    )
    state.execute(
        "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) "
        "VALUES ('A_kapanis_v10', 'Mantıklı Mehmet', '2026-01-02_Adana_1', 'ganyan', '[1]', 50.0, 't0')"
    )
    state.commit()
    state.close()

    def boom(*a, **k):
        raise AssertionError("forward_v5 çalıştırılmamalıydı")
    monkeypatch.setattr(vb.subprocess, "run", boom)

    args = SimpleNamespace(date="2026-01-01", state_db=str(state_path), main_db=str(tmp_path / "yok.db"),
                           morning_db=str(tmp_path / "m.db"), model_cache_dir="x")
    vb.cmd_place_b(args)                                    # aynı gün Track B bahsi var -> atlanır
    assert "atlandı" in capsys.readouterr().out

    conn = sqlite3.connect(str(state_path))
    assert vb._track_has_bets(conn, "B_sabah_fund06", "2026-01-01")
    assert not vb._track_has_bets(conn, "B_sabah_fund06", "2026-01-02")   # başka günün/başka izin bahsi engellemez
    assert not vb._track_has_bets(conn, "B_sabah_fund06", "2026-01-03")


def _add_altili_schedule(main, date, city, which, start_race, end_race):
    main.execute(
        "INSERT INTO altili (date, city, which, start_race, end_race, legs, payout) VALUES (?,?,?,?,?,NULL,NULL)",
        (date, city, which, start_race, end_race),
    )
    main.commit()


def test_altili_groups_place_and_settle_end_to_end():
    main = _main_db()
    date, city = "2026-02-01", "Adana"
    pred_rows = []
    for no in range(1, 7):
        rid = f"{date}_{city}_{no}"
        _add_race(main, rid, date, city, no, f"{12 + no}:00", "result",
                   [(1, f"h{no}a", 1, 2.0, 0), (2, f"h{no}b", 2, 4.0, 0)])
        _add_snap(main, rid, 1, "t1", 50.0, 2.0)
        _add_snap(main, rid, 2, "t1", 50.0, 4.0)
        pred_rows.append((rid, 1, "v10_hlb", 0.9))
        pred_rows.append((rid, 2, "v10_hlb", 0.1))
    _add_altili_schedule(main, date, city, 1, 1, 6)   # program kazısı: altılı 1-6 (sonuç henüz yok)

    pred = _pred_db(pred_rows)
    day = vb.build_day(main, pred, date, "v10_hlb", snap_which="max")
    day_by_rid = {r.rid: r for r in day}
    groups = vb._altili_groups(main, date)
    assert groups == [kp.AltiliGroup(city, 1, tuple(f"{date}_{city}_{n}" for n in range(1, 7)))]

    picks = kp.p_altili_model(groups, day_by_rid)
    assert len(picks) == 1
    pick = picks[0]
    assert pick.persona == "Altılı Ayşe"
    assert pick.bet_type == "altili"
    for leg_sel in pick.combo["selected"]:
        assert 1 in leg_sel   # her ayakta modelin favorisi (horse 1) seçimde olmalı

    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)
    now = "2026-02-01T09:00:00"
    n = vb._insert_picks(state, "A_kapanis_v10", picks, now, replace=False)
    assert n == 1
    stake = state.execute("SELECT stake_tl FROM vb_bets WHERE persona='Altılı Ayşe'").fetchone()[0]
    assert stake == pytest.approx(kp.BASE * pick.w)

    # Henüz sonuç yok -> settle bekler
    combo = json.loads(state.execute("SELECT combo FROM vb_bets WHERE persona='Altılı Ayşe'").fetchone()[0])
    assert vb._settle_one(main, "altili", None, combo, stake=stake) is None

    # Sonuç geldi: her ayakta at 1 kazandı, ikramiye 50.000 TL
    main.execute(
        "UPDATE altili SET legs = ?, payout = ? WHERE date=? AND city=? AND which=1",
        (json.dumps([[1]] * 6), 50_000.0, date, city),
    )
    main.commit()
    win, odds_ret = vb._settle_one(main, "altili", None, combo, stake=stake)
    assert win is True
    assert odds_ret * stake == pytest.approx(50_000.0)


def _write_multi_model_fixture(tmp_path, pred_by_model, status="scheduled"):
    from scripts.forward_v5 import PREDICTIONS_V5_SQL

    main_path = tmp_path / "main.db"
    state_path = tmp_path / "state.db"

    main = sqlite3.connect(str(main_path))
    main.executescript(
        """
        CREATE TABLE races (race_id TEXT PRIMARY KEY, date TEXT, city TEXT, race_no INT,
                             post_time TEXT, status TEXT);
        CREATE TABLE runners (race_id TEXT, prog_no INT, horse_key TEXT, finish INT, ganyan REAL,
                              scratched INT DEFAULT 0);
        CREATE TABLE agf_snapshots (race_id TEXT, prog_no INT, captured_at TEXT, agf_pct REAL, ganyan_live REAL);
        CREATE TABLE bets (race_id TEXT, bet TEXT, combo TEXT, payout REAL);
        CREATE TABLE altili (date TEXT, city TEXT, which INT, start_race INT, end_race INT,
                              legs TEXT, payout REAL, PRIMARY KEY(date, city, which));
        """
    )
    _add_race(
        main,
        "2026-03-01_Adana_1",
        "2026-03-01",
        "Adana",
        1,
        "12:00",
        status,
        [(1, "h1", 1 if status == "result" else None, 2.0, 0),
         (2, "h2", 2 if status == "result" else None, 4.0, 0),
         (3, "h3", 3 if status == "result" else None, 8.0, 0)],
    )
    for pno, agf, gl in ((1, 60.0, 2.0), (2, 25.0, 4.0), (3, 15.0, 8.0)):
        _add_snap(main, "2026-03-01_Adana_1", pno, "2026-03-01T11:55:00", agf, gl)
    main.close()

    state = sqlite3.connect(str(state_path))
    state.execute(PREDICTIONS_V5_SQL)
    vb.ensure_schema(state)
    for mv, probs in pred_by_model.items():
        for pno, p_win in enumerate(probs, start=1):
            state.execute(
                "INSERT INTO predictions_v5 (race_id, prog_no, model_version, created_at, minutes_to_post, "
                "p_win, agf_used, s_cov, g_cov) VALUES (?,?,?,?,?,?,?,?,?)",
                ("2026-03-01_Adana_1", pno, mv, "2026-03-01T11:55:00", 5.0, p_win, None, 1.0, 1.0),
            )
    state.commit()
    state.close()
    return main_path, state_path


def test_place_a_places_all_four_models_with_distinct_picks(tmp_path):
    from types import SimpleNamespace

    main_path, state_path = _write_multi_model_fixture(
        tmp_path,
        {
            "v7_tcjp": (0.60, 0.25, 0.15),
            "v8_an": (0.60, 0.25, 0.15),
            "v9_kssb": (0.15, 0.65, 0.20),
            "v10_hlb": (0.15, 0.65, 0.20),
        },
    )
    vb.cmd_place_a(SimpleNamespace(date="2026-03-01", main_db=str(main_path), state_db=str(state_path)))

    state = sqlite3.connect(str(state_path))
    tracks = {r[0] for r in state.execute("SELECT DISTINCT track FROM vb_bets").fetchall()}
    assert tracks == {"A_kapanis_v7", "A_kapanis_v8", "A_kapanis_v9", "A_kapanis_v10"}

    mehmet_picks = {
        r[0]: json.loads(r[1])
        for r in state.execute(
            "SELECT track, combo FROM vb_bets WHERE persona = 'Mantıklı Mehmet'"
        ).fetchall()
    }
    assert mehmet_picks["A_kapanis_v7"] == [1]
    assert mehmet_picks["A_kapanis_v8"] == [1]
    assert mehmet_picks["A_kapanis_v9"] == [2]
    assert mehmet_picks["A_kapanis_v10"] == [2]


def test_place_a_skips_missing_models_without_phantom_bets(tmp_path, capsys):
    from types import SimpleNamespace

    main_path, state_path = _write_multi_model_fixture(
        tmp_path,
        {
            "v8_an": (0.60, 0.25, 0.15),
            "v10_hlb": (0.15, 0.65, 0.20),
        },
    )
    vb.cmd_place_a(SimpleNamespace(date="2026-03-01", main_db=str(main_path), state_db=str(state_path)))
    out = capsys.readouterr().out
    assert "v7_tcjp tahmini yok, atlandı" in out
    assert "v9_kssb tahmini yok, atlandı" in out

    state = sqlite3.connect(str(state_path))
    counts = dict(state.execute("SELECT track, COUNT(*) FROM vb_bets GROUP BY track").fetchall())
    assert counts.get("A_kapanis_v7", 0) == 0
    assert counts.get("A_kapanis_v9", 0) == 0
    assert counts.get("A_kapanis_v8", 0) > 0
    assert counts.get("A_kapanis_v10", 0) > 0


def test_settle_isolates_sequential_replay_across_all_four_track_a_models(tmp_path):
    from types import SimpleNamespace

    main_path = tmp_path / "main.db"
    state_path = tmp_path / "state.db"
    main = sqlite3.connect(str(main_path))
    main.executescript(
        """
        CREATE TABLE races (race_id TEXT PRIMARY KEY, date TEXT, city TEXT, race_no INT,
                             post_time TEXT, status TEXT);
        CREATE TABLE runners (race_id TEXT, prog_no INT, horse_key TEXT, finish INT, ganyan REAL,
                              scratched INT DEFAULT 0);
        CREATE TABLE agf_snapshots (race_id TEXT, prog_no INT, captured_at TEXT, agf_pct REAL, ganyan_live REAL);
        CREATE TABLE bets (race_id TEXT, bet TEXT, combo TEXT, payout REAL);
        CREATE TABLE altili (date TEXT, city TEXT, which INT, start_race INT, end_race INT,
                              legs TEXT, payout REAL, PRIMARY KEY(date, city, which));
        """
    )
    _add_race(main, "2026-03-01_Adana_1", "2026-03-01", "Adana", 1, "12:00", "result",
              [(1, "h1a", 1, 4.0, 0), (2, "h1b", 2, 6.0, 0)])
    _add_race(main, "2026-03-01_Adana_2", "2026-03-01", "Adana", 2, "12:30", "result",
              [(1, "h2a", 2, 4.0, 0), (2, "h2b", 1, 5.0, 0)])
    main.close()

    state = sqlite3.connect(str(state_path))
    vb.ensure_schema(state)
    # v7: Bitik Bilal 1. koşuda kaybeder ([2]) -> 2. koşu 100 TL olmalı
    # v8: Bitik Bilal 1. koşuda kazanır ([1]) -> 2. koşu 50 TL kalmalı
    # v9/v10: 1. koşuda kaybeder ([2]), Stratejik Selin bağımsız Kelly hesabıyla oynar
    rows = [
        ("A_kapanis_v7", "Bitik Bilal", "2026-03-01_Adana_1", "[2]", None, None),
        ("A_kapanis_v7", "Bitik Bilal", "2026-03-01_Adana_2", "[1]", None, None),
        ("A_kapanis_v8", "Bitik Bilal", "2026-03-01_Adana_1", "[1]", None, None),
        ("A_kapanis_v8", "Bitik Bilal", "2026-03-01_Adana_2", "[1]", None, None),
        ("A_kapanis_v9", "Stratejik Selin", "2026-03-01_Adana_1", "[1]", 0.4, 0.2),
        ("A_kapanis_v10", "Stratejik Selin", "2026-03-01_Adana_1", "[2]", 0.1, 0.2),
    ]
    for track, persona, rid, combo, pm, pa in rows:
        state.execute(
            "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, p_model, p_agf, placed_at) "
            "VALUES (?, ?, ?, 'ganyan', ?, 50.0, ?, ?, 't0')",
            (track, persona, rid, combo, pm, pa),
        )
    state.commit()
    state.close()

    vb.cmd_settle(SimpleNamespace(main_db=str(main_path), state_db=str(state_path)))

    state = sqlite3.connect(str(state_path))
    bitik_r2 = dict(
        state.execute(
            "SELECT track, stake_tl FROM vb_bets WHERE persona='Bitik Bilal' AND race_id='2026-03-01_Adana_2'"
        ).fetchall()
    )
    assert bitik_r2["A_kapanis_v7"] == pytest.approx(100.0)
    assert bitik_r2["A_kapanis_v8"] == pytest.approx(50.0)

    selin_v9 = state.execute(
        "SELECT settled, win, stake_tl FROM vb_bets WHERE track='A_kapanis_v9' AND persona='Stratejik Selin'"
    ).fetchone()
    selin_v10 = state.execute(
        "SELECT settled, win, stake_tl FROM vb_bets WHERE track='A_kapanis_v10' AND persona='Stratejik Selin'"
    ).fetchone()
    assert selin_v9 == (1, 1, pytest.approx(200.0))
    assert selin_v10 == (1, None, pytest.approx(0.0))


def test_report_includes_model_summary_and_all_five_tracks(tmp_path):
    from types import SimpleNamespace

    state_path = tmp_path / "state.db"
    out_md = tmp_path / "VIRTUAL_BAYI.md"
    state = sqlite3.connect(str(state_path))
    vb.ensure_schema(state)
    for idx, (track, _mv, _label, _short) in enumerate(vb.ALL_TRACKS):
        state.execute(
            "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at, settled, win, payout_tl) "
            "VALUES (?, 'Mantıklı Mehmet', ?, 'ganyan', '[1]', 50.0, 't0', 1, 1, ?)",
            (track, f"r{idx}", 100.0 + idx * 50.0),
        )
    state.commit()
    state.close()

    vb.cmd_report(SimpleNamespace(state_db=str(state_path), out=str(out_md)))
    md = out_md.read_text(encoding="utf-8")
    assert "## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)" in md
    assert "| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah |" in md
    for _track, _mv, label, _short in vb.ALL_TRACKS:
        assert f"## {label}" in md
    assert "| Mantıklı Mehmet | 10,050 (1) | 10,100 (1) | 10,150 (1) | 10,200 (1) | 10,250 (1) |" in md


def test_track_a_altili_uses_only_data_known_at_first_leg_post(tmp_path):
    """A izi kuponu ilk ayakta alınır: sonraki ayakların sonradan gelen AGF'si/tahmini kuponu etkilemez."""
    from types import SimpleNamespace
    from scripts.forward_v5 import PREDICTIONS_V5_SQL

    date, city = "2026-04-01", "Adana"
    main_path, state_path = tmp_path / "main.db", tmp_path / "state.db"
    main = sqlite3.connect(str(main_path))
    _main_db().backup(main)
    state = sqlite3.connect(str(state_path))
    state.execute(PREDICTIONS_V5_SQL)
    vb.ensure_schema(state)
    for no in range(1, 7):
        rid, post = f"{date}_{city}_{no}", f"{13 + no}:00"          # 1. ayak 14:00
        _add_race(main, rid, date, city, no, post, "scheduled",
                  [(1, f"h{no}a", None, None, 0), (2, f"h{no}b", None, None, 0)])
        for cap, a1, a2 in ((f"{date}T13:55:00+03:00", 90.0, 10.0), (f"{date}T{13 + no}:30:00+03:00", 5.0, 95.0)):
            _add_snap(main, rid, 1, cap, a1, 2.0)
            _add_snap(main, rid, 2, cap, a2, 4.0)
        for pno, p in ((1, 0.9), (2, 0.1)):
            state.execute(
                "INSERT INTO predictions_v5 (race_id, prog_no, model_version, created_at, p_win) VALUES (?,?,?,?,?)",
                (rid, pno, "v10_hlb", f"{date}T{12 + no}:52:00+03:00", p),   # her koşu kendi saatinden 8 dk önce
            )
    _add_altili_schedule(main, date, city, 1, 1, 6)
    # eski (geleceği gören) A izi kuponu: raporda sayılmaz
    state.execute(
        "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at, settled, win, payout_tl) "
        "VALUES ('A_kapanis_v10', 'Altılı Ayşe', 'eski', 'altili', '{\"selected\": []}', 200.0, 't0', 1, 1, 9999.0)"
    )
    state.commit()
    main.close()
    state.close()

    vb.cmd_place_a(SimpleNamespace(date=date, main_db=str(main_path), state_db=str(state_path)))

    state = sqlite3.connect(str(state_path))
    new = state.execute(
        "SELECT persona, combo FROM vb_bets WHERE track = 'A_kapanis_v10' AND bet_type = 'altili' AND race_id != 'eski'"
    ).fetchall()
    assert [r[0] for r in new] == ["Kuponcu Kemal"]          # Ayşe: sonraki ayakların tahmini 14:00'te yok
    combo = json.loads(new[0][1])
    assert combo["cutoff"] == f"{date}T14:00:00+03:00"
    assert all(leg[0] == 1 for leg in combo["selected"])      # 13:55 favorisi (1); sonradan favori olan 2 değil
    assert vb._ledger(state, "A_kapanis_v10", "Altılı Ayşe")["bank"] == pytest.approx(kp.BANK0)
    assert vb._ledger(state, "A_kapanis_v10", "Kuponcu Kemal")["n_pending"] == 1


def test_place_b_places_both_morning_tracks(tmp_path, monkeypatch):
    from types import SimpleNamespace
    from scripts.forward_v5 import PREDICTIONS_V5_SQL

    date, rid = "2026-05-01", "2026-05-01_Adana_1"
    main = sqlite3.connect(str(tmp_path / "main.db"))
    _main_db().backup(main)
    _add_race(main, rid, date, "Adana", 1, "14:00", "scheduled",
              [(1, "h1", None, None, 0), (2, "h2", None, None, 0)])
    _add_snap(main, rid, 1, f"{date}T09:40:00+03:00", 60.0, 2.0)
    _add_snap(main, rid, 2, f"{date}T09:40:00+03:00", 40.0, 4.0)
    main.close()
    morning = sqlite3.connect(str(tmp_path / "m.db"))
    morning.execute(PREDICTIONS_V5_SQL)
    for model, fav in (("fund_06", 1), ("v10_hlb", 2)):
        for pno in (1, 2):
            morning.execute(
                "INSERT INTO predictions_v5 (race_id, prog_no, model_version, created_at, p_win) VALUES (?,?,?,?,?)",
                (rid, pno, model, f"{date}T09:41:00+03:00", 0.8 if pno == fav else 0.2),
            )
    morning.commit()
    morning.close()
    cmds = []
    monkeypatch.setattr(vb.subprocess, "run", lambda cmd, **k: cmds.append(cmd))

    (tmp_path / f"{date}_Adana.csv").write_text("1. Kosu : 14.00;X\nGANYAN;İKİLİ;PLASE İKİLİ\n", encoding="utf-8")
    vb.cmd_place_b(SimpleNamespace(date=date, state_db=str(tmp_path / "state.db"), main_db=str(tmp_path / "main.db"),
                                   morning_db=str(tmp_path / "m.db"), model_cache_dir="x", prog_dir=str(tmp_path)))

    assert "fund_06,v10_hlb" in cmds[0]
    vb.cmd_report(SimpleNamespace(state_db=str(tmp_path / "state.db"), out=str(tmp_path / "r.md")))
    assert "| PLASE İKİLİ | İkili İlhan |" in (tmp_path / "r.md").read_text(encoding="utf-8")
    state = sqlite3.connect(str(tmp_path / "state.db"))
    got = dict(state.execute("SELECT track, combo FROM vb_bets WHERE persona = 'Mantıklı Mehmet'"))
    assert got == {"B_sabah_fund06": "[1]", "B_sabah_v10": "[2]"}     # her iz kendi modelinin favorisini oynar


def _two_city_day(tmp_path, date):
    """Adana gündüz (13:00-), İzmir akşam (17:45-): altışar koşu, birer altılı, her koşuda 1 numara net favori."""
    main = sqlite3.connect(str(tmp_path / "main.db"))
    _main_db().backup(main)
    rows = []
    for city, posts in (("Adana", [f"{12 + n}:00" for n in range(1, 7)]),
                        ("İzmir", ["17:45", "18:30", "19:00", "19:30", "20:00", "20:30"])):
        for no, post in enumerate(posts, 1):
            rid = f"{date}_{city}_{no}"
            _add_race(main, rid, date, city, no, post, "scheduled", [(1, f"{city}{no}a", None, None, 0), (2, f"{city}{no}b", None, None, 0)])
            for pno, agf in ((1, 80.0), (2, 20.0)):
                _add_snap(main, rid, pno, f"{date}T09:40:00+03:00", agf, None)
            rows += [(rid, 1, 0.8), (rid, 2, 0.2)]
        _add_altili_schedule(main, date, city, 1, 1, 6)
        (tmp_path / f"{date}_{city}.csv").write_text("1. Kosu : 14.00;X\nGANYAN;1. 3'LÜ GANYAN;PLASE İKİLİ\n", encoding="utf-8")
    main.close()
    return rows


def _write_preds(path, rows, models):
    from scripts.forward_v5 import PREDICTIONS_V5_SQL
    conn = sqlite3.connect(str(path))
    conn.execute(PREDICTIONS_V5_SQL)
    for model in models:
        conn.executemany("INSERT INTO predictions_v5 (race_id, prog_no, model_version, created_at, p_win) VALUES (?,?,?,'t0',?)",
                         [(rid, pno, model, p) for rid, pno, p in rows])
    conn.commit()
    conn.close()


def _coupons(tmp_path, track):
    state = sqlite3.connect(str(tmp_path / "state.db"))
    return sorted({(rid.split("_")[1], bt) for rid, bt in state.execute(
        "SELECT race_id, bet_type FROM vb_bets WHERE track = ? AND bet_type IN ('altili', 'g3', 'plase_ikili')", (track,))})


def test_evening_city_coupons_wait_until_an_hour_before_first_race(tmp_path, monkeypatch):
    """Sabah kuponunda akşam hipodromunun altılı/çoklusu yoktur; ilk koşuya 60 dk kala taze tahminle bir kez yazılır."""
    import datetime as dt
    from types import SimpleNamespace

    date = "2026-05-01"
    rows = _two_city_day(tmp_path, date)
    _write_preds(tmp_path / "m.db", rows, ("fund_06", "v10_hlb"))
    runs = []
    monkeypatch.setattr(vb.subprocess, "run", lambda cmd, **k: runs.append(cmd))
    args = SimpleNamespace(date=date, state_db=str(tmp_path / "state.db"), main_db=str(tmp_path / "main.db"),
                           morning_db=str(tmp_path / "m.db"), late_db=str(tmp_path / "l.db"), model_cache_dir="x",
                           prog_dir=str(tmp_path))
    vb.cmd_place_b(args)
    # tek koşuluk "plase ikili" sabah kalır; fund_06 izi (sabah deneyi) değişmez
    assert _coupons(tmp_path, "B_sabah_v10") == [("Adana", "altili"), ("Adana", "g3"), ("Adana", "plase_ikili"), ("İzmir", "plase_ikili")]
    state = sqlite3.connect(str(tmp_path / "state.db"))
    assert state.execute("SELECT COUNT(*) FROM vb_bets WHERE track = 'B_sabah_fund06' AND bet_type = 'altili'").fetchone()[0] == 2

    from scripts.forward_v5 import PREDICTIONS_V5_SQL
    state.execute(PREDICTIONS_V5_SQL)
    state.commit()
    at = lambda hm: dt.datetime.fromisoformat(f"{date}T{hm}:00+03:00")
    _write_preds(tmp_path / "l.db", rows, ("v10_hlb",))
    del runs[:]
    assert vb.cmd_place_late(args, now=at("16:30")) == 3 and not runs         # henüz erken
    assert vb.cmd_place_late(args, now=at("17:40")) == 3 and not runs         # ilk koşuya çok az kaldı
    assert vb.cmd_place_late(args, now=at("16:46")) == 0
    assert ("İzmir", "altili") in _coupons(tmp_path, "B_sabah_v10") and ("İzmir", "g3") in _coupons(tmp_path, "B_sabah_v10")
    assert "v10_hlb" in runs[0] and str(tmp_path / "l.db") in runs[0]
    del runs[:]
    assert vb.cmd_place_late(args, now=at("16:55")) == 3 and not runs         # ikinci kez yazılmaz


def test_late_coupons_never_delay_an_upcoming_unpredicted_race(tmp_path, monkeypatch):
    """Kupon tahmini birkaç dakika sürer: tahmini yazılmamış yakın koşu varken başlamaz."""
    import datetime as dt
    from types import SimpleNamespace
    from scripts.forward_v5 import PREDICTIONS_V5_SQL

    date = "2026-05-01"
    rows = _two_city_day(tmp_path, date)
    state = sqlite3.connect(str(tmp_path / "state.db"))
    vb.ensure_schema(state)
    state.execute(PREDICTIONS_V5_SQL)
    state.commit()
    _write_preds(tmp_path / "l.db", rows, ("v10_hlb",))
    runs = []
    monkeypatch.setattr(vb.subprocess, "run", lambda cmd, **k: runs.append(cmd))
    args = SimpleNamespace(date=date, state_db=str(tmp_path / "state.db"), main_db=str(tmp_path / "main.db"),
                           late_db=str(tmp_path / "l.db"), model_cache_dir="x", prog_dir=str(tmp_path))
    now = dt.datetime.fromisoformat(f"{date}T16:50:00+03:00")
    assert vb.cmd_place_late(args, now=now) == 3 and not runs                 # 17:00 koşusunun tahmini bekleniyor
    state.execute("INSERT INTO predictions_v5 (race_id, prog_no, model_version, created_at, p_win) VALUES (?, 1, 'v10_hlb', 't0', 0.8)",
                  (f"{date}_Adana_5",))
    state.commit()
    assert vb.cmd_place_late(args, now=now) == 0 and len(runs) == 1


def test_page_announces_evening_coupons_until_they_arrive(tmp_path):
    from scripts import send_whatsapp_links as wl

    date = "2026-05-01"
    _two_city_day(tmp_path, date)
    main = sqlite3.connect(str(tmp_path / "main.db"))
    state = sqlite3.connect(str(tmp_path / "state.db"))
    vb.ensure_schema(state)
    assert wl.page_data(main, state, date)["late"] == [{"city": "İzmir", "post": "17:45", "at": "16:45"}]
    rid = "|".join(f"{date}_İzmir_{n}" for n in range(1, 4))
    state.execute("INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) VALUES "
                  "('B_sabah_v10', 'Altılı Ayşe', ?, 'g3', ?, 0.0, 't0')",
                  (rid, json.dumps({"bet": "1. 3'LÜ GANYAN", "selected": [[1], [1], [1]], "combos": 1})))
    assert wl.page_data(main, state, date)["late"] == []


def test_whatsapp_page_has_send_link_without_phone_number(tmp_path):
    from urllib.parse import parse_qs, urlparse
    from scripts import send_whatsapp_links as wa

    date, rid = "2026-06-01", "2026-06-01_Adana_1"
    main = sqlite3.connect(str(tmp_path / "main.db"))
    _main_db().backup(main)
    _add_race(main, rid, date, "Adana", 1, "14:00", "scheduled", [(1, "h1", None, None, 0)])
    main.close()
    state = sqlite3.connect(str(tmp_path / "state.db"))
    vb.ensure_schema(state)
    state.execute(
        "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) "
        "VALUES ('B_sabah_v10', 'Mantıklı Mehmet', ?, 'ganyan', '[1]', 50.0, 't0')", (rid,))
    state.commit()
    state.close()

    out = tmp_path / "KUPON.md"
    args = ["--main-db", str(tmp_path / "main.db"), "--state-db", str(tmp_path / "state.db"), "--out", str(out)]
    assert wa.main(args + ["--date", date]) == 0
    link = out.read_text(encoding="utf-8").split("](", 1)[1].split(")", 1)[0]
    assert link.startswith("https://wa.me/?text=")
    assert "Mantıklı Mehmet: GANYAN: 1" in parse_qs(urlparse(link).query)["text"][0]
    assert wa.main(args + ["--date", "2026-06-02"]) == 0
    assert "kayıtlı bahis yok" in out.read_text(encoding="utf-8")      # dünkü linkler ortada kalmaz


def test_place_live_tips_only_predicted_upcoming_races(tmp_path):
    import datetime
    from types import SimpleNamespace
    from scripts import send_whatsapp_links as wa
    from scripts.forward_v5 import PREDICTIONS_V5_SQL

    date = "2026-07-01"
    main = sqlite3.connect(str(tmp_path / "main.db"))
    _main_db().backup(main)
    for no, post in ((1, "13:00"), (2, "14:00"), (3, "15:00")):    # 1 başlamış, 2 tahminli, 3 tahminsiz
        rid = f"{date}_Adana_{no}"
        _add_race(main, rid, date, "Adana", no, post, "scheduled",
                  [(1, f"h{no}a", None, None, 0), (2, f"h{no}b", None, None, 0), (3, f"h{no}c", None, None, 0)])
        for pno, agf, gl in ((1, 70.0, 1.4), (2, 20.0, 5.0), (3, 10.0, 11.0)):
            _add_snap(main, rid, pno, f"{date}T12:50:00+03:00", agf, gl)
    state = sqlite3.connect(str(tmp_path / "state.db"))
    state.execute(PREDICTIONS_V5_SQL)
    for no in (1, 2):
        for pno, p in ((1, 0.3), (2, 0.5), (3, 0.2)):
            state.execute(
                "INSERT INTO predictions_v5 (race_id, prog_no, model_version, created_at, p_win) VALUES (?,?,?,?,?)",
                (f"{date}_Adana_{no}", pno, "v10_hlb", f"{date}T12:52:00+03:00", p))
    state.commit()

    args = SimpleNamespace(date=date, main_db=str(tmp_path / "main.db"), state_db=str(tmp_path / "state.db"))
    now = datetime.datetime.fromisoformat(f"{date}T13:52:00+03:00")
    vb.cmd_place_live(args, now=now)
    q = "SELECT race_id, bet_type FROM vb_bets WHERE track = 'C_canli_v10'"
    first = state.execute(q).fetchall()
    assert {r[0] for r in first} == {f"{date}_Adana_2"}
    assert {r[1] for r in first} <= set(vb.LIVE_BET_TYPES)
    vb.cmd_place_live(args, now=now)
    assert state.execute(q).fetchall() == first                      # ikinci çağrı eklemez

    page = wa.build_live_messages(main, state, date)
    assert len(page) == 1 and page[0][0].startswith("⭐")            # at 2: p=0,5, AGF payı 0,2 -> yıldız
    out = tmp_path / "KUPON.md"
    assert wa.main(["--main-db", args.main_db, "--state-db", args.state_db, "--date", date, "--out", str(out)]) == 0
    text = out.read_text(encoding="utf-8")
    assert "Adana 2. koşu (14:00)" in text and "https://wa.me/?text=" in text


def test_extra_bet_types_parse_place_settle_and_page(tmp_path):
    """Diğer türler: program satırından ayaklar, B-v10 seçimi, ödeme satırı ayrıştırma, kasaya girmeme, sayfa."""
    from ganyan.kumarbaz_extra import extra_picks, settle_extra
    from ganyan.kumarbaz_personas import DayRace
    from ganyan.parse_results import parse_bet_line

    DATE = "2026-12-02"
    foot = {1: "GANYAN;İKİLİ", 2: "7'Lİ PLASE;7'Lİ GANYAN;1. 3'LÜ GANYAN;GANYAN;İKİLİ;PLASE İKİLİ;SIRALI 5 Lİ BAHİS",
            4: "5'Lİ GANYAN;GANYAN;İKİLİ", 5: "4'LÜ GANYAN;GANYAN;İKİLİ", 6: "2. 3'LÜ GANYAN;GANYAN;İKİLİ",
            8: "[(6)A,(14)B,] eküridir.GANYAN;İKİLİ;TABELA BAHİS;TABELA BAHİS SIRASIZ;SABİT İKİLİ"}
    text = "".join(f"{n}. Kosu : 1{n}.00;X\n{foot.get(n, 'GANYAN;İKİLİ')}\n" for n in range(1, 9))
    (tmp_path / f"{DATE}_İstanbul.csv").write_text(text, encoding="utf-8")
    p = [0.4, 0.25, 0.15, 0.1, 0.06, 0.04]
    day = {f"{DATE}_İstanbul_{n}": DayRace(f"{DATE}_İstanbul_{n}", [1, 2, 3, 4, 5, 6], p, p, [2.0] * 6)
           for n in range(1, 9)}
    picks = extra_picks(tmp_path, DATE, day)
    by = {(k.persona, k.combo["bet"]): k for k in picks}
    assert len(picks) == 2 * 6 + 4 and all(k.w == 0.0 for k in picks)
    seven = by[("Altılı Ayşe", "7'Lİ GANYAN")]
    assert [r.rsplit("_", 1)[1] for r in seven.race_id.split("|")] == list("2345678")
    assert seven.combo["combos"] <= 160
    assert by[("Üçlü Ümit", "TABELA BAHİS")].combo["selected"] == [1, 2, 3, 4]

    line = ("7'Lİ PLASE(1,2/1,2/1/1/1/1/1) :259,70 TL, 1. 3'LÜ GANYAN(1/1/1) :94,90 TL, PLASE(1) :1,05 TL, "
            "7'Lİ GANYAN(1/1/1/1/1/1/9) :842.344,90 TL, PLASE İKİLİ(1/2) :13,40 TL, "
            "TABELA BAHİS(2/1/3/4) :13.174,12 TL, TABELA BAHİS SIRASIZ(2/1/3/4) :160,57 TL")
    last = f"{DATE}_İstanbul_8"
    bets, _ = parse_bet_line(line, last, DATE, "İstanbul", 8)
    assert [b["combo"] for b in bets if b["bet"] == "PLASE"] == ["1"]

    main = sqlite3.connect(":memory:")
    main.execute("CREATE TABLE races (race_id TEXT, status TEXT)")
    main.execute("CREATE TABLE bets (race_id TEXT, bet TEXT, combo TEXT, payout REAL)")
    main.execute("INSERT INTO races VALUES (?, 'result')", (last,))
    main.executemany("INSERT INTO bets VALUES (:race_id, :bet, :combo, :payout)", bets)

    def settle(persona, name):
        k = by[(persona, name)]
        return settle_extra(main, k.bet_type, "x|" + last, k.combo)

    assert settle("Altılı Ayşe", "7'Lİ PLASE") == (True, 259.70)
    assert settle("Altılı Ayşe", "7'Lİ GANYAN")[0] is False
    assert settle("İkili İlhan", "PLASE İKİLİ") == (True, 13.40)
    assert settle("Üçlü Ümit", "TABELA BAHİS")[0] is False
    assert settle("Üçlü Ümit", "TABELA BAHİS SIRASIZ") == (True, 160.57)

    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)
    assert vb._insert_picks(state, "B_sabah_v10", picks, f"{DATE}T10:00:00", replace=False) == len(picks)
    state.execute("UPDATE vb_bets SET settled = 1, win = 1, payout_tl = 500")
    assert vb._ledger(state, "B_sabah_v10", "Altılı Ayşe")["bank"] == vb.BANK0

    main.execute("DROP TABLE races")
    main.execute("CREATE TABLE races (race_id TEXT, city TEXT, race_no INT, post_time TEXT, date TEXT)")
    for n, rid in enumerate(day, 1):
        main.execute("INSERT INTO races VALUES (?, 'İstanbul', ?, '12:00', ?)", (rid, n, DATE))
    from scripts import send_whatsapp_links as wl

    page = "\n".join(t for t, _ in wl.build_messages(main, state, DATE, "B_sabah_v10"))
    for name in ("3'LÜ GANYAN", "4'LÜ GANYAN", "5'Lİ GANYAN", "7'Lİ GANYAN", "7'Lİ PLASE", "PLASE İKİLİ",
                 "SIRALI 5 Lİ BAHİS", "TABELA BAHİS SIRASIZ"):
        assert name in page


def test_web_page_json_has_post_times_live_tip_and_coupons(tmp_path):
    from scripts import send_whatsapp_links as wl

    date = "2026-07-01"
    main = sqlite3.connect(str(tmp_path / "main.db"))
    _main_db().backup(main)
    for no in (1, 2, 3):
        _add_race(main, f"{date}_Adana_{no}", date, "Adana", no, f"1{3 + no}:00", "scheduled", [(1, f"h{no}", None, None, 0)])
    main.execute("UPDATE runners SET name = upper(horse_key)")
    main.commit()
    main.close()
    state = sqlite3.connect(str(tmp_path / "state.db"))
    vb.ensure_schema(state)
    three = f"{date}_Adana_1|{date}_Adana_2|{date}_Adana_3"
    for track, persona, rid, bet_type, combo, stake in (
        ("C_canli_v10", "Değerci Deniz", f"{date}_Adana_2", "ganyan", "[1]", 50.0),
        ("B_sabah_v10", "Çifte Çağla", f"{date}_Adana_1|{date}_Adana_2", "cifte", "[1, 1]", 50.0),
        ("B_sabah_v10", "Altılı Ayşe", three, "g3", '{"bet": "1. 3\'LÜ GANYAN", "selected": [[1], [1], [1]], "combos": 1}', 0.0),
        ("A_kapanis_v10", "Mantıklı Mehmet", f"{date}_Adana_1", "ganyan", "[1]", 50.0),
    ):
        state.execute("INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) "
                      "VALUES (?,?,?,?,?,?,'t0')", (track, persona, rid, bet_type, combo, stake))
    state.commit()
    state.close()
    out = tmp_path / "k.json"
    wl.main(["--main-db", str(tmp_path / "main.db"), "--state-db", str(tmp_path / "state.db"), "--date", date,
             "--out", str(tmp_path / "k.md"), "--json", str(out)])
    d = json.loads(out.read_text(encoding="utf-8"))
    assert [r["post"] for r in d["races"]] == ["14:00", "15:00", "16:00"]
    assert d["races"][1]["star"] and d["races"][1]["live"][0]["persona"] == "Değerci Deniz"
    cifte, = d["races"][0]["morning"]                                    # A izi yok
    assert (cifte["persona"], cifte["desc"], cifte["type"]) == ("Çifte Çağla", "ÇİFTE (1-2. koşu): 1-1", "ÇİFTE (1-2. koşu)")
    assert [h["name"] for h in cifte["picks"]] == ["H1", "H2"] and cifte["res"] is None
    assert d["multi"][0]["name"] == "1. 3'LÜ GANYAN" and d["multi"][0]["end"] == 3
    assert d["multi"][0]["hits"] == [None, None, None] and d["races"][0]["result"] == []


def test_page_scorecard_counts_only_paid_settled_page_tracks(tmp_path):
    """Karne: sabah + canlı izlerin paralı bahisleri gün gün; ek türler, sayılmayanlar ve A izi girmez."""
    from scripts import send_whatsapp_links as wl

    state = sqlite3.connect(str(tmp_path / "state.db"))
    vb.ensure_schema(state)
    day, rid = "2026-07-02", "2026-07-02_Adana_1"
    for track, persona, bet_type, race_id, stake, settled, win, payout in (
        ("B_sabah_v10", "Değerci Deniz", "ganyan", rid, 50.0, 1, 1, 400.0),
        ("B_sabah_v10", "Stratejik Selin", "ganyan", rid, 60.0, 1, 1, 480.0),     # aynı tahmin: tek vuruş
        ("B_sabah_v10", "Temkinli Tarık", "plase", rid, 50.0, 1, 0, 0.0),
        ("B_sabah_v10", "Dengeli Derya", "plase", rid, 50.0, 1, None, None),      # sayılmadı
        ("B_sabah_v10", "Altılı Ayşe", "g3", rid, 0.0, 1, 1, 900.0),              # parasız ek tür
        ("C_canli_v10", "Temkinli Tarık", "ganyan", rid, 50.0, 0, None, None),    # bekliyor
        ("A_kapanis_v10", "Temkinli Tarık", "ganyan", rid, 50.0, 1, 1, 999.0),
        ("C_canli_v10", "Temkinli Tarık", "ganyan", "2026-07-01_Adana_2", 50.0, 1, 0, 0.0),
    ):
        state.execute("INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at, settled, win, "
                      "payout_tl) VALUES (?,?,?,?,'[1]',?,'t0',?,?,?)",
                      (track, persona, race_id, bet_type, stake, settled, win, payout))
    new, old = wl._scorecard(state, ("B_sabah_v10", "C_canli_v10"))
    assert (new["date"], old["date"]) == (day, "2026-07-01")
    assert new["morning"] == {"n": 3, "hit": 2, "stake": 160.0, "ret": 880.0, "wait": 0,
                              "best": {"label": "Adana 1. koşu GANYAN", "net": 770.0}}
    assert new["live"] == {"n": 0, "hit": 0, "stake": 0.0, "ret": 0.0, "wait": 1}
    assert "morning" not in old and old["live"]["n"] == 1 and "best" not in old["live"]


def test_live_results_write_only_decided_races_settle_and_mark_page(tmp_path, monkeypatch):
    """Gün içi sonuç: yalnız kazananı ve ikramiyesi yazılmış koşu yazılır (kısmi dosyadaki kazanansız koşu iptal
    sayılmaz), bahis kapanır, sayfa verisinde sonuç, tuttu ve ikramiye görünür."""
    import datetime as dt
    from types import SimpleNamespace
    from ganyan.db import init_db
    from scripts import send_whatsapp_links as wl

    date = "2026-08-01"
    main = init_db(str(tmp_path / "main.db"))
    for no, post in ((1, "13:00"), (2, "13:30")):
        rid = f"{date}_Adana_{no}"
        main.execute("INSERT INTO races (race_id, date, city, race_no, post_time, status) VALUES (?,?,?,?,?,?)",
                     (rid, date, "Adana", no, post, "scheduled"))
        for pno in (1, 2):
            main.execute("INSERT INTO runners (race_id, prog_no, horse_key) VALUES (?,?,?)", (rid, pno, f"h{no}{pno}"))
    main.commit()
    main.close()
    state = sqlite3.connect(str(tmp_path / "state.db"))
    vb.ensure_schema(state)
    for track, persona, no, combo in (("C_canli_v10", "Mantıklı Mehmet", 1, "[1]"),
                                      ("B_sabah_v10", "Temkinli Tarık", 2, "[2]")):
        state.execute("INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) "
                      "VALUES (?,?,?,'ganyan',?,50.0,'t0')", (track, persona, f"{date}_Adana_{no}", combo))
    state.commit()
    state.close()

    blank = ("name", "name_raw", "age", "sex", "sire", "dam", "weight", "jockey", "owner", "trainer", "gate", "hp",
             "time_s", "agf_close", "agf_close_rank")

    def race(no, status):
        return {"race_id": f"{date}_Adana_{no}", "date": date, "city": "Adana", "race_no": no, "post_time": None,
                "yg_no": None, "cls": "", "breed": "", "distance": None, "surface": "", "status": status}

    def runner(no, pno, fin, gny):
        return {**dict.fromkeys(blank), "race_id": f"{date}_Adana_{no}", "horse_key": f"h{no}{pno}",
                "finish": fin, "ganyan": gny, "scratched": 0}

    parsed = {"races": [race(1, "result"), race(2, "cancelled")],      # 2. koşu dosyada var ama henüz koşulmadı
              "runners": [runner(1, 1, 1, 2.5), runner(1, 2, 2, None), runner(2, 1, None, None), runner(2, 2, None, None)],
              "bets": [], "altili": []}
    calls = []
    monkeypatch.setattr(vb, "tjk_get", lambda url, **k: calls.append(url) or (200, b"x"))
    monkeypatch.setattr(vb, "parse_results_file", lambda path, date, city: parsed)
    monkeypatch.setattr(vb, "LIVE_RESULT_GAP_S", 0)
    args = SimpleNamespace(date=date, main_db=str(tmp_path / "main.db"), state_db=str(tmp_path / "state.db"),
                           res_dir=str(tmp_path / "res"))

    def at(hm):
        return dt.datetime.fromisoformat(f"{date}T{hm}:00+03:00")

    assert vb.cmd_live_results(args, now=at("13:02")) == 3 and not calls     # 1. koşu yeni başladı
    assert vb.cmd_live_results(args, now=at("13:10")) == 3 and len(calls) == 1  # derece var, ikramiye henüz yok
    parsed["bets"] = [{"race_id": f"{date}_Adana_1", "bet": "GANYAN", "combo": "1", "payout": 2.5}]
    assert vb.cmd_live_results(args, now=at("13:12")) == 0 and len(calls) == 2
    assert vb.cmd_live_results(args, now=at("13:13")) == 3 and len(calls) == 2

    main = sqlite3.connect(str(tmp_path / "main.db"))
    assert dict(main.execute("SELECT race_no, status FROM races")) == {1: "result", 2: "scheduled"}
    state = sqlite3.connect(str(tmp_path / "state.db"))
    d = wl.page_data(main, state, date)
    assert d["races"][0]["result"] == [1, 2]
    bet, = d["races"][0]["live"]
    assert (bet["persona"], bet["desc"], bet["res"], bet["pay"]) == ("Mantıklı Mehmet", "GANYAN: 1", "win", 2.5)
    assert d["races"][1]["morning"][0]["res"] is None and d["races"][1]["result"] == []


def test_unplayable_tips_hidden_on_page_and_whatsapp(tmp_path):
    """Koşuda açılmamış türdeki tavsiye sayfada ve WhatsApp metninde görünmez; program dosyası yoksa hiçbiri gizlenmez."""
    from scripts import send_whatsapp_links as wl

    date = "2026-09-01"
    main = sqlite3.connect(":memory:")
    _main_db().backup(main)
    for no in (1, 2, 3):
        _add_race(main, f"{date}_Adana_{no}", date, "Adana", no, f"1{3 + no}:00", "scheduled", [(1, f"h{no}", None, None, 0)])
    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)

    def rid(*nos):
        return "|".join(f"{date}_Adana_{n}" for n in nos)

    for track, persona, race_id, bet_type, combo in (
        ("B_sabah_v10", "Plase Pınar", rid(1), "plase", "[1]"),          # 1. koşuda plase yok -> gizli
        ("B_sabah_v10", "Mantıklı Mehmet", rid(1), "ganyan", "[1]"),
        ("B_sabah_v10", "Çifte Çağla", rid(1, 2), "cifte", "[1, 1]"),     # 1. çifte 1. koşudan başlar
        ("B_sabah_v10", "Çifte Çağla", rid(2, 3), "cifte", "[1, 1]"),     # 2. koşudan çifte başlamaz -> gizli
        ("B_sabah_v10", "Plase Pınar", rid(2), "plase", "[1]"),
        ("C_canli_v10", "Üçlü Ümit", rid(2), "uclu", "[1, 2, 3]"),        # 2. koşuda üçlü yok -> gizli
        ("C_canli_v10", "Plase Pınar", rid(2), "plase", "[1]"),
    ):
        state.execute("INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) "
                      "VALUES (?,?,?,?,?,50.0,'t0')", (track, persona, race_id, bet_type, combo))
    (tmp_path / f"{date}_Adana.csv").write_text(
        "1. Kosu : 14.00;X\n1. ÇİFTE Bu koşudan başlar;GANYAN;İKİLİ;SIRALI İKİLİ\n"
        "2. Kosu : 15.00;X\nGANYAN;İKİLİ;PLASE\n3. Kosu : 16.00;X\nGANYAN;İKİLİ;PLASE\n", encoding="utf-8")
    offers = wl._offers(tmp_path, date)

    d = wl.page_data(main, state, date, offers=offers)
    shown = {(r["no"], b["persona"]) for r in d["races"] for b in r["live"] + r["morning"]}
    assert shown == {(1, "Mantıklı Mehmet"), (1, "Çifte Çağla"), (2, "Plase Pınar")}
    morning = "\n".join(t for t, _ in wl.build_messages(main, state, date, "B_sabah_v10", offers=offers))
    assert "PLASE: 1" in morning and morning.count("Plase Pınar") == 1 and morning.count("ÇİFTE") == 1
    live = "\n".join(t for t, _ in wl.build_live_messages(main, state, date, offers=offers))
    assert "Plase Pınar" in live and "Üçlü Ümit" not in live

    d = wl.page_data(main, state, date, offers=wl._offers(tmp_path / "yok", date))
    assert sum(len(r["live"]) + len(r["morning"]) for r in d["races"]) == 7


def test_page_marks_non_runners_and_shows_horse_names(tmp_path):
    """Programda "(Koşmaz)" yazan at: tek atlık bahis gizlenir, çok atlıda ve kuponda işaretlenir; adlar, AGF ve
    koşu bilgisi sayfa verisinde yer alır."""
    from scripts import send_whatsapp_links as wl

    date, rid = "2026-09-02", "2026-09-02_Adana_1"
    main = sqlite3.connect(":memory:")
    _main_db().backup(main)
    _add_race(main, rid, date, "Adana", 1, "14:00", "scheduled", [(1, "bir", None, None, 0), (2, "iki", None, None, 0)])
    main.execute("UPDATE races SET breed = 'Ingiliz', distance = 1400, surface = 'Kum', cls = 'Maiden'")
    main.execute("UPDATE runners SET name = 'AT ' || prog_no")
    _add_snap(main, rid, 1, f"{date}T10:00:00+03:00", 20.0, None)
    _add_snap(main, rid, 1, f"{date}T12:00:00+03:00", 33.0, None)
    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)
    for persona, bet_type, combo in (("Mantıklı Mehmet", "ganyan", "[1]"), ("Rastgele Remzi", "ganyan", "[2]"),
                                     ("İkili İlhan", "ikili", "[1, 2]")):
        state.execute("INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at) "
                      "VALUES ('B_sabah_v10',?,?,?,?,50.0,'t0')", (persona, rid, bet_type, combo))
    (tmp_path / f"{date}_Adana.csv").write_text(
        "1. Kosu : 14.00;X\n1;BİR;3y\n2;İKİ KG (Koşmaz);3y\nGANYAN;İKİLİ\n", encoding="utf-8")
    d = wl.page_data(main, state, date, scratched=wl._scratched(tmp_path, date))
    race, = d["races"]
    assert race["info"] == "1400 m · Kum · İngiliz · Maiden"
    assert [b["persona"] for b in race["morning"]] == ["Mantıklı Mehmet", "İkili İlhan"]
    assert race["morning"][0]["picks"] == [{"n": 1, "name": "AT 1", "agf": 33.0, "out": False}]
    assert [h["out"] for h in race["morning"][1]["picks"]] == [False, True]


def test_day_done_and_late_altili_live_results(tmp_path, monkeypatch):
    """day-done: tüm koşular ve altılı ikramiyeleri kapanmadan 3, hepsi kapanınca 0 döner;
    son koşu GANYAN'dan sonra geç gelen altılı ikramiyesi de live-results ile yakalanır."""
    import datetime as dt
    from types import SimpleNamespace
    from ganyan.db import init_db

    date = "2026-08-02"
    main_path = str(tmp_path / "main.db")
    state_path = str(tmp_path / "state.db")
    main = init_db(main_path)
    for no, post in ((1, "19:00"), (2, "19:30"), (3, "20:00"), (4, "20:30"), (5, "21:00"), (6, "21:30")):
        rid = f"{date}_Adana_{no}"
        status = "result" if no < 6 else "scheduled"
        main.execute("INSERT INTO races (race_id, date, city, race_no, post_time, status) VALUES (?,?,?,?,?,?)",
                     (rid, date, "Adana", no, post, status))
        main.execute("INSERT INTO runners (race_id, prog_no, horse_key, finish, ganyan) VALUES (?,1,?,?,2.0)",
                     (rid, f"h{no}", 1 if no < 6 else None))
    main.execute("INSERT INTO altili (date, city, which, start_race, end_race, legs, payout) VALUES (?,?,?,?,?,NULL,NULL)",
                 (date, "Adana", 1, 1, 6))
    main.commit()
    main.close()

    state = sqlite3.connect(state_path)
    vb.ensure_schema(state)
    state.close()

    args = SimpleNamespace(date=date, main_db=main_path, state_db=state_path, res_dir=str(tmp_path / "res"))
    assert vb.cmd_day_done(args) == 3

    blank = ("name", "name_raw", "age", "sex", "sire", "dam", "weight", "jockey", "owner", "trainer", "gate", "hp",
             "time_s", "agf_close", "agf_close_rank")
    rid6 = f"{date}_Adana_6"
    parsed = {
        "races": [{"race_id": rid6, "date": date, "city": "Adana", "race_no": 6, "post_time": "21:30",
                   "yg_no": None, "cls": "", "breed": "", "distance": None, "surface": "", "status": "result"}],
        "runners": [{**dict.fromkeys(blank), "race_id": rid6, "horse_key": "h6", "finish": 1, "ganyan": 2.5, "scratched": 0}],
        "bets": [{"race_id": rid6, "bet": "GANYAN", "combo": "1", "payout": 2.5}],
        "altili": [],
    }
    monkeypatch.setattr(vb, "tjk_get", lambda url, **k: (200, b"x"))
    monkeypatch.setattr(vb, "parse_results_file", lambda path, date, city: parsed)
    monkeypatch.setattr(vb, "LIVE_RESULT_GAP_S", 0)

    t1 = dt.datetime.fromisoformat(f"{date}T21:45:00+03:00")
    # Önce yalnız 6. koşu GANYAN gelir -> koşu kapanır ama altılı hâlâ NULL olduğundan day-done = 3
    assert vb.cmd_live_results(args, now=t1) == 0
    assert vb.cmd_day_done(args) == 3

    # 3 dk sonra altılı satırı CSV'ye düşer -> live-results yakalar ve day-done = 0 olur
    parsed["altili"] = [{"date": date, "city": "Adana", "which": 1, "start_race": 1, "end_race": 6,
                         "legs": [[1]] * 6, "payout": 1250.0}]
    t2 = dt.datetime.fromisoformat(f"{date}T21:48:00+03:00")
    assert vb.cmd_live_results(args, now=t2) == 0
    assert vb.cmd_day_done(args) == 0
    assert vb.cmd_live_results(args, now=t2) == 3


def test_page_runners_pools_and_day_results_data(tmp_path):
    """page_data: tüm koşan at olasılıklarını (morning + live override) ve günün çoklu havuzlarını taşır;
    day_results_data: günün sonuç ve resmî ikramiye özetini üretir."""
    from scripts import send_whatsapp_links as wl

    date = "2026-09-10"
    main = sqlite3.connect(":memory:")
    _main_db().backup(main)
    for no in range(1, 7):
        rid = f"{date}_Bursa_{no}"
        _add_race(
            main, rid, date, "Bursa", no, f"1{no}:00", "result" if no == 1 else "scheduled",
            [(1, f"h{no}1", 1 if no == 1 else None, 2.4 if no == 1 else None, 0),
             (2, f"h{no}2", 2 if no == 1 else None, None, 0)],
        )
        main.execute("UPDATE runners SET name = 'AT ' || prog_no WHERE race_id = ?", (rid,))
        _add_snap(main, rid, 1, f"{date}T10:00:00+03:00", 55.0, None)
        _add_snap(main, rid, 2, f"{date}T10:00:00+03:00", 45.0, None)
    main.execute(
        "INSERT INTO altili (date, city, which, start_race, end_race, legs, payout) VALUES (?,?,?,?,?,?,?)",
        (date, "Bursa", 1, 1, 6, json.dumps([[1]] * 6), 4200.5),
    )
    main.execute(
        "INSERT INTO bets (race_id, bet, combo, payout) VALUES (?,?,?,?)",
        (f"{date}_Bursa_1", "PLASE", "1", 1.55),
    )
    main.commit()

    morning = sqlite3.connect(":memory:")
    morning.execute("CREATE TABLE predictions_v5 (race_id TEXT, prog_no INT, model_version TEXT, p_win REAL, created_at TEXT)")
    morning.execute("INSERT INTO predictions_v5 VALUES (?,?,?,?,?)", (f"{date}_Bursa_1", 1, "v10_hlb", 0.50, "t0"))
    morning.execute("INSERT INTO predictions_v5 VALUES (?,?,?,?,?)", (f"{date}_Bursa_1", 2, "v10_hlb", 0.50, "t0"))
    morning.commit()

    state = sqlite3.connect(":memory:")
    vb.ensure_schema(state)
    state.execute("CREATE TABLE predictions_v5 (race_id TEXT, prog_no INT, model_version TEXT, p_win REAL, created_at TEXT)")
    state.execute("INSERT INTO predictions_v5 VALUES (?,?,?,?,?)", (f"{date}_Bursa_1", 1, "v10_hlb", 0.62, "t1"))
    state.commit()

    d = wl.page_data(main, state, date, pred_conns=[morning])
    r1 = d["races"][0]
    assert [(x["n"], x["p"], x["agf"]) for x in r1["runners"]] == [(1, 0.62, 55.0), (2, 0.5, 45.0)]
    assert len(d["pools"]) == 1 and d["pools"][0]["kind"] == "altili" and d["pools"][0]["unit_tl"] == 1.25

    res = wl.day_results_data(main, date)
    assert res["date"] == date
    assert res["races"][f"{date}_Bursa_1"]["finish"] == [1, 2]
    assert res["races"][f"{date}_Bursa_1"]["ganyan"] == {"1": 2.4}
    assert res["altili"][0]["payout"] == 4200.5
    assert res["bets"][f"{date}_Bursa_1"]["PLASE"] == [["1", 1.55]]

    # Sanal kumarbaz karneleri (personas_karne)
    state.execute(
        "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at, settled, win, payout_tl) "
        "VALUES ('B_sabah_v10','Değerci Deniz',?,'ganyan','[1]',50.0,'t0',1,1,200.0)",
        (f"{date}_Bursa_1",),
    )
    state.execute(
        "INSERT INTO vb_bets (track, persona, race_id, bet_type, combo, stake_tl, placed_at, settled, win, payout_tl) "
        "VALUES ('C_canli_v10','Bitik Bilal',?,'ganyan','[2]',100.0,'t0',1,0,0.0)",
        (f"{date}_Bursa_1",),
    )
    state.commit()
    d2 = wl.page_data(main, state, date, pred_conns=[morning])
    by_p = {x["persona"]: x for x in d2["personas_karne"]}
    assert by_p["Değerci Deniz"]["morning"]["net"] == 150.0 and by_p["Değerci Deniz"]["morning"]["roi"] == 300.0
    assert by_p["Bitik Bilal"]["martingale"] is True and by_p["Bitik Bilal"]["live"]["net"] == -100.0

    # Bülten meta alanları (jokey, kilo, start, HP, son6, canlı ganyan) tam şemada runners'a aktarılır
    from ganyan.db import init_db
    full_db = init_db(str(tmp_path / "full.db"))
    full_db.execute(
        "INSERT INTO races (race_id, date, city, race_no, post_time, status, breed, distance, surface, cls) "
        "VALUES (?,?,?,?,?,?,?,?,?,?)",
        (f"{date}_Bursa_1", date, "Bursa", 1, "14:00", "scheduled", "Ingiliz", 1400, "Kum", "Handikap 15"),
    )
    full_db.execute(
        "INSERT INTO runners (race_id, prog_no, horse_key, name, weight, jockey, gate, hp, son6, kgs, scratched) "
        "VALUES (?,?,?,?,?,?,?,?,?,?,0)",
        (f"{date}_Bursa_1", 1, "hk1", "BİRİNCİ", 58.5, "H.KARATAŞ", 4, 62.0, "K1K2Ç3", 14),
    )
    full_db.execute(
        "INSERT INTO agf_snapshots (race_id, prog_no, captured_at, agf_pct, ganyan_live) VALUES (?,?,?,?,?)",
        (f"{date}_Bursa_1", 1, f"{date}T13:50:00+03:00", 38.5, 2.75),
    )
    full_db.commit()
    d3 = wl.page_data(full_db, state, date, pred_conns=[morning])
    full_db.close()
    ru = d3["races"][0]["runners"][0]
    assert ru["jk"] == "H.KARATAŞ" and ru["kg"] == 58.5 and ru["st"] == 4 and ru["hp"] == 62.0
    assert ru["s6"] == "K1K2Ç3" and ru["kgs"] == 14 and ru["g"] == 2.75


def test_place_live_temkinli_and_bitik_use_agf_favorite_not_thin_live_odds(tmp_path):
    """Canlı izde sığ ganyan havuzu gürültüsü yerine AGF 1. favorisi seçilir (Cesur Cemal canlı oranı korur)."""
    import datetime
    from types import SimpleNamespace
    from scripts.forward_v5 import PREDICTIONS_V5_SQL

    date = "2026-07-02"
    rid = f"{date}_Adana_1"
    main = sqlite3.connect(str(tmp_path / "main.db"))
    _main_db().backup(main)
    _add_race(main, rid, date, "Adana", 1, "14:00", "scheduled",
              [(1, "h1", None, None, 0), (2, "h2", None, None, 0), (3, "h3", None, None, 0)])
    # #1 gerçek AGF 1. favorisi (%60), #2 sığ havuzda geçici en düşük canlı ganyan (1.50), #3 sürpriz (12.0)
    for pno, agf, gl in ((1, 60.0, 3.5), (2, 10.0, 1.5), (3, 30.0, 12.0)):
        _add_snap(main, rid, pno, f"{date}T13:50:00+03:00", agf, gl)
    state = sqlite3.connect(str(tmp_path / "state.db"))
    state.execute(PREDICTIONS_V5_SQL)
    for pno, p in ((1, 0.50), (2, 0.20), (3, 0.30)):
        state.execute(
            "INSERT INTO predictions_v5 (race_id, prog_no, model_version, created_at, p_win) VALUES (?,?,?,?,?)",
            (rid, pno, "v10_hlb", f"{date}T13:52:00+03:00", p),
        )
    state.commit()

    args = SimpleNamespace(date=date, main_db=str(tmp_path / "main.db"), state_db=str(tmp_path / "state.db"))
    vb.cmd_place_live(args, now=datetime.datetime.fromisoformat(f"{date}T13:53:00+03:00"))
    by_p = dict(state.execute(
        "SELECT persona, combo FROM vb_bets WHERE track = 'C_canli_v10' AND race_id = ?", (rid,)
    ).fetchall())
    assert by_p["Temkinli Tarık"] == "[1]"
    assert by_p["Bitik Bilal"] == "[1]"
    assert by_p["Cesur Cemal"] == "[3]"



