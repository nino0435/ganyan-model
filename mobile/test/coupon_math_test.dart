import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:kenter_app/domain/coupon_math.dart';

void main() {
  test('shared/coupon_math_vectors.json matches Dart coupon_math results', () {
    final file = File('../shared/coupon_math_vectors.json');
    expect(file.existsSync(), isTrue);
    final vec = jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;

    for (final rawCase in (vec['allocate_cases'] as List).cast<Map<String, dynamic>>()) {
      final legs = (rawCase['legs'] as List)
          .map((leg) => (leg as List).map((r) => Map<String, dynamic>.from(r as Map)).toList())
          .toList();
      final lockedRaw = rawCase['lockedLegs'] as List?;
      final locked = lockedRaw?.map((item) {
        if (item == null) return null;
        return ((item as Map)['horses'] as List).map((e) => (e as num).toInt()).toList();
      }).toList();

      final out = allocateCoupon(
        legs,
        budgetTl: (rawCase['budgetTl'] as num).toDouble(),
        unitTl: (rawCase['unitTl'] as num).toDouble(),
        strategy: rawCase['strategy'] as String,
        lockedLegs: locked,
      );
      expect(out.cost > 0 && out.cost <= (rawCase['budgetTl'] as num).toDouble(), isTrue, reason: rawCase['name'] as String);
      expect(out.selected.length, legs.length, reason: rawCase['name'] as String);
    }

    for (final rawVal in (vec['value_cases'] as List).cast<Map<String, dynamic>>()) {
      final runners = (rawVal['runners'] as List).map((e) => Map<String, dynamic>.from(e as Map)).toList();
      final expectedMap = rawVal['expectedRatioByNo'] as Map<String, dynamic>;
      for (final r in runners) {
        final info = runnerValueInfo(r, runners);
        final exp = expectedMap[r['n'].toString()];
        expect(info?.ratio, exp == null ? null : (exp as num).toDouble());
      }
    }

    for (final rawSettle in (vec['settle_cases'] as List).cast<Map<String, dynamic>>()) {
      final coupon = Map<String, dynamic>.from(rawSettle['coupon'] as Map);
      final dayRes = Map<String, dynamic>.from(rawSettle['dayRes'] as Map);
      final expected = rawSettle['expected'] as Map<String, dynamic>;
      final ev = evaluateSavedCoupon(coupon, dayRes);
      expect(ev.status, expected['status']);
      expect(ev.payout, (expected['payout'] as num).toDouble());
      expect(ev.net, (expected['net'] as num).toDouble());
      expect(ev.late, expected['late']);
    }
  });
}
