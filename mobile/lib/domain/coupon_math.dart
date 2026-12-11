import 'dart:math' as math;

class ScoredRunner {
  final int n;
  final String name;
  final double p;
  final double agf;
  final double score;

  const ScoredRunner({
    required this.n,
    required this.name,
    required this.p,
    required this.agf,
    required this.score,
  });
}

class AllocationResult {
  final List<List<int>> selected;
  final List<int> k;
  final int combos;
  final double cost;
  final double hitProb;
  final bool fallbackAgf;

  const AllocationResult({
    required this.selected,
    required this.k,
    required this.combos,
    required this.cost,
    required this.hitProb,
    required this.fallbackAgf,
  });
}

class ValueInfo {
  final double p;
  final double agfPct;
  final double ratio;

  const ValueInfo({
    required this.p,
    required this.agfPct,
    required this.ratio,
  });
}

class CouponEvaluation {
  final List<bool?> hits;
  final String status; // "pending" | "win" | "lose" | "void"
  final double? payout;
  final double? net;
  final bool late;

  const CouponEvaluation({
    required this.hits,
    required this.status,
    required this.payout,
    required this.net,
    required this.late,
  });
}

int _prod(List<int> arr) {
  var r = 1;
  for (final v in arr) {
    r *= v;
  }
  return r;
}

({List<ScoredRunner> items, bool fallbackAgf}) scoreLegRunners(
  List<Map<String, dynamic>> runners, {
  String strategy = 'model',
  Set<int>? avoidFirstSet,
}) {
  final active = runners.where((r) => r['out'] != true).toList();
  if (active.isEmpty) return (items: const [], fallbackAgf: false);

  final hasModel = active.any((r) => r['p'] is num && (r['p'] as num) > 0);
  final rawP = active.map((r) => (r['p'] is num && (r['p'] as num) > 0) ? (r['p'] as num).toDouble() : 0.0).toList();
  final sumP = rawP.fold(0.0, (a, b) => a + b);
  final rawA = active.map((r) => (r['agf'] is num && (r['agf'] as num) > 0) ? (r['agf'] as num).toDouble() : 0.0).toList();
  final sumA = rawA.fold(0.0, (a, b) => a + b);

  final fallbackAgf = strategy != 'agf' && !hasModel;
  final items = <ScoredRunner>[];

  for (var i = 0; i < active.length; i++) {
    final r = active[i];
    final pNorm = sumP > 0 ? rawP[i] / sumP : (sumA > 0 ? rawA[i] / sumA : 1.0 / active.length);
    final aNorm = sumA > 0 ? rawA[i] / sumA : 1.0 / active.length;
    var score = pNorm;
    if (strategy == 'agf') {
      score = aNorm;
    } else if (strategy == 'surpriz') {
      final ratio = pNorm / math.max(aNorm, 0.025);
      score = pNorm * math.pow(math.min(ratio, 4.0), 0.75).toDouble();
    } else if (strategy == 'sigorta') {
      final n = (r['n'] as num).toInt();
      score = (avoidFirstSet != null && avoidFirstSet.contains(n)) ? pNorm * 0.45 : pNorm;
    }
    items.add(ScoredRunner(
      n: (r['n'] as num).toInt(),
      name: (r['name'] ?? '').toString(),
      p: pNorm,
      agf: aNorm,
      score: score,
    ));
  }

  items.sort((a, b) {
    final cmp = b.score.compareTo(a.score);
    return cmp != 0 ? cmp : a.n.compareTo(b.n);
  });
  return (items: items, fallbackAgf: fallbackAgf);
}

AllocationResult allocateCoupon(
  List<List<Map<String, dynamic>>> legsRunners, {
  double budgetTl = 200,
  double unitTl = 1.25,
  String strategy = 'model',
  List<int>? minPerLeg,
  List<Set<int>>? avoidSets,
  List<List<int>?>? lockedLegs,
}) {
  final nLegs = legsRunners.length;
  if (nLegs == 0 || budgetTl < unitTl - 1e-9) {
    return const AllocationResult(selected: [], k: [], combos: 0, cost: 0, hitProb: 0, fallbackAgf: false);
  }

  var anyFallback = false;
  final scoredLegs = <List<ScoredRunner>>[];
  for (var j = 0; j < nLegs; j++) {
    final res = scoreLegRunners(
      legsRunners[j],
      strategy: strategy,
      avoidFirstSet: avoidSets != null ? avoidSets[j] : null,
    );
    if (res.fallbackAgf) anyFallback = true;
    scoredLegs.add(res.items);
  }

  if (scoredLegs.any((l) => l.isEmpty)) {
    return AllocationResult(selected: const [], k: const [], combos: 0, cost: 0, hitProb: 0, fallbackAgf: anyFallback);
  }

  final fixedSel = List<List<int>?>.filled(nLegs, null);
  for (var j = 0; j < nLegs; j++) {
    final lk = lockedLegs != null ? lockedLegs[j] : null;
    if (lk == null || lk.isEmpty) continue;
    final validSet = scoredLegs[j].map((e) => e.n).toSet();
    final cleaned = lk.where(validSet.contains).toSet().toList()..sort();
    if (cleaned.isNotEmpty) fixedSel[j] = cleaned;
  }

  final k = List<int>.generate(nLegs, (j) {
    if (fixedSel[j] != null) return fixedSel[j]!.length;
    final want = minPerLeg != null ? minPerLeg[j] : 1;
    return math.min(math.max(1, want), scoredLegs[j].length);
  });

  if (unitTl * _prod(k) > budgetTl + 1e-9) {
    for (var j = 0; j < nLegs; j++) {
      if (fixedSel[j] == null) k[j] = 1;
    }
  }

  final sSums = List<double>.generate(nLegs, (j) {
    if (fixedSel[j] != null) {
      final fSet = fixedSel[j]!.toSet();
      return scoredLegs[j].where((it) => fSet.contains(it.n)).fold(0.0, (a, b) => a + b.score);
    }
    return scoredLegs[j].take(k[j]).fold(0.0, (a, b) => a + b.score);
  });

  while (true) {
    final curCombos = _prod(k);
    var bestJ = -1;
    var bestRatio = -1.0;

    for (var j = 0; j < nLegs; j++) {
      if (fixedSel[j] != null) continue;
      final kj = k[j];
      if (kj >= scoredLegs[j].length) continue;
      final newCombos = (curCombos ~/ kj) * (kj + 1);
      if (unitTl * newCombos > budgetTl + 1e-9) continue;
      final nextScore = scoredLegs[j][kj].score;
      if (nextScore <= 0) continue;
      final sj = math.max(sSums[j], 1e-15);
      final gain = math.log(sj + nextScore) - math.log(sj);
      final costDelta = math.log((kj + 1) / kj);
      final ratio = gain / costDelta;
      if (ratio > bestRatio + 1e-15) {
        bestRatio = ratio;
        bestJ = j;
      }
    }
    if (bestJ < 0) break;
    sSums[bestJ] += scoredLegs[bestJ][k[bestJ]].score;
    k[bestJ] += 1;
  }

  final selected = List<List<int>>.generate(
    nLegs,
    (j) => fixedSel[j] != null ? List<int>.from(fixedSel[j]!) : scoredLegs[j].take(k[j]).map((it) => it.n).toList(),
  );
  final combos = _prod(k);
  final cost = (unitTl * combos * 100).roundToDouble() / 100.0;
  var hitProb = 1.0;
  for (var j = 0; j < nLegs; j++) {
    final sSet = selected[j].toSet();
    final legP = scoredLegs[j].where((it) => sSet.contains(it.n)).fold(0.0, (a, b) => a + b.p);
    hitProb *= legP.clamp(0.0, 1.0);
  }

  return AllocationResult(
    selected: selected,
    k: k,
    combos: combos,
    cost: cost,
    hitProb: hitProb,
    fallbackAgf: anyFallback,
  );
}

ValueInfo? runnerValueInfo(Map<String, dynamic> runner, [List<Map<String, dynamic>>? allRunners]) {
  if (runner['out'] == true) return null;
  final pRaw = runner['p'];
  final agfRaw = runner['agf'];
  if (pRaw is! num || pRaw < 0.08 || agfRaw is! num || agfRaw <= 0) return null;
  final p = pRaw.toDouble();
  final rawAgf = agfRaw.toDouble();
  var agfShare = rawAgf / 100.0;
  if (allRunners != null && allRunners.isNotEmpty) {
    final sumA = allRunners.fold(
      0.0,
      (acc, h) => h['out'] != true && h['agf'] is num && (h['agf'] as num) > 0 ? acc + (h['agf'] as num).toDouble() : acc,
    );
    if (sumA > 0) agfShare = rawAgf / sumA;
  }
  final ratio = p / math.max(agfShare, 0.005);
  if (ratio < 1.5) return null;
  return ValueInfo(p: p, agfPct: agfShare * 100.0, ratio: (ratio * 10).roundToDouble() / 10.0);
}

bool isCouponClosed(String dateStr, String postTime, [int? nowMs]) {
  if (dateStr.isEmpty || postTime.isEmpty) return false;
  final parsed = DateTime.tryParse('${dateStr}T$postTime:00+03:00');
  if (parsed == null) return false;
  final current = nowMs ?? DateTime.now().millisecondsSinceEpoch;
  return current >= parsed.millisecondsSinceEpoch;
}

bool isSavedLate(Map<String, dynamic> coupon) {
  final firstPost = (coupon['first_post'] ?? '').toString();
  final dateStr = (coupon['date'] ?? '').toString();
  final createdMs = coupon['created_at_ms'];
  if (firstPost.isEmpty || dateStr.isEmpty || createdMs is! num) return false;
  final postParsed = DateTime.tryParse('${dateStr}T$firstPost:00+03:00');
  if (postParsed == null) return false;
  return createdMs.toInt() >= postParsed.millisecondsSinceEpoch;
}

CouponEvaluation evaluateSavedCoupon(Map<String, dynamic> coupon, Map<String, dynamic>? dayRes) {
  final legs = (coupon['legs'] as List?)?.cast<Map<String, dynamic>>() ?? const [];
  final rids = (coupon['race_ids'] as List?)?.map((e) => e.toString()).toList() ??
      legs.map((l) => (l['race_id'] ?? '').toString()).toList();
  final late = isSavedLate(coupon);

  final racesMap = dayRes?['races'] as Map<String, dynamic>?;
  if (dayRes == null || racesMap == null) {
    return CouponEvaluation(hits: List<bool?>.filled(legs.length, null), status: 'pending', payout: null, net: null, late: late);
  }

  final topN = coupon['kind'] == 'p7' ? 2 : 1;
  final hits = <bool?>[];
  for (var idx = 0; idx < legs.length; idx++) {
    final leg = legs[idx];
    final rid = (leg['race_id'] ?? rids[idx]).toString();
    final r = racesMap[rid] as Map<String, dynamic>?;
    final finish = (r?['finish'] as List?)?.map((e) => (e as num).toInt()).toList();
    if (r == null || r['status'] != 'result' || finish == null || finish.isEmpty) {
      hits.add(null);
      continue;
    }
    final winners = finish.take(topN).toSet();
    final horses = (leg['horses'] as List?)?.map((e) => (e as num).toInt()) ?? const [];
    hits.add(horses.any(winners.contains));
  }

  final stake = ((coupon['cost_tl'] ?? 0) as num).toDouble();
  final unitTl = ((coupon['unit_tl'] ?? 1) as num).toDouble();
  if (coupon['kind'] == 'altili') {
    final city = (coupon['city'] ?? '').toString();
    final altiliList = (dayRes['altili'] as List?)?.cast<Map<String, dynamic>>() ?? const [];
    final allPendingOrResult = rids.map((id) => racesMap[id] as Map<String, dynamic>?).toList();
    if (allPendingOrResult.any((r) => r?['status'] == 'cancelled')) {
      return CouponEvaluation(hits: hits, status: 'void', payout: null, net: null, late: late);
    }
    if (hits.any((h) => h == false)) {
      return CouponEvaluation(hits: hits, status: 'lose', payout: 0.0, net: -stake, late: late);
    }
    if (hits.any((h) => h == null)) {
      return CouponEvaluation(hits: hits, status: 'pending', payout: null, net: null, late: late);
    }
    final firstNo = legs.isNotEmpty ? (legs[0]['no'] as num?)?.toInt() : null;
    Map<String, dynamic>? matchAlt;
    for (final a in altiliList) {
      if (a['city'] == city && (firstNo == null || a['start'] == firstNo)) {
        matchAlt = a;
        break;
      }
    }
    final rawPay = (matchAlt?['payout'] as num?)?.toDouble();
    final misli = unitTl > 0 ? unitTl / 1.25 : 1.0;
    final payout = rawPay != null ? (rawPay * misli * 100).roundToDouble() / 100.0 : null;
    return CouponEvaluation(
      hits: hits,
      status: 'win',
      payout: payout,
      net: payout != null ? payout - stake : null,
      late: late,
    );
  }

  return CouponEvaluation(hits: hits, status: 'pending', payout: null, net: null, late: late);
}

String strategyLabel(String s) {
  return switch (s) {
    'model' => 'KENTER Modeli',
    'agf' => 'Halk (AGF)',
    'surpriz' => 'Sürpriz / Değer',
    'sigorta' => 'Sigorta',
    'manual' => 'Elle',
    _ => s,
  };
}
