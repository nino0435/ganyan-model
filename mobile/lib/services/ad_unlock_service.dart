import 'package:flutter/foundation.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

/// Soyut ödüllü reklam arayüzü: ilk sürüm AdMob SSV kullanır;
/// gerekirse aynı arayüz arkasından AppLovin MAX B planına geçilebilir.
abstract class AdUnlockService {
  Future<void> initialize();
  Future<bool> showRewardedUnlock({
    required String uid,
    required String raceId,
    required String date,
  });
}

class AdMobUnlockService implements AdUnlockService {
  RewardedAd? _rewardedAd;

  // Test ID'leri; canlı yayında AdMob Console'dan alınan gerçek birim ID'leri konur.
  static String get _adUnitId => defaultTargetPlatform == TargetPlatform.iOS
      ? const String.fromEnvironment('ADMOB_REWARDED_IOS', defaultValue: 'ca-app-pub-3940256099942544/1712485313')
      : const String.fromEnvironment('ADMOB_REWARDED_ANDROID', defaultValue: 'ca-app-pub-3940256099942544/5224354917');

  @override
  Future<void> initialize() async {
    await MobileAds.instance.initialize();
  }

  @override
  Future<bool> showRewardedUnlock({
    required String uid,
    required String raceId,
    required String date,
  }) async {
    var earned = false;
    await RewardedAd.load(
      adUnitId: _adUnitId,
      request: const AdRequest(),
      rewardedAdLoadCallback: RewardedAdLoadCallback(
        onAdLoaded: (ad) async {
          ad.setServerSideOptions(
            ServerSideVerificationOptions(customData: '$uid|$raceId|$date'),
          );
          _rewardedAd = ad;
          await _rewardedAd!.show(
            onUserEarnedReward: (_, _) {
              earned = true;
            },
          );
        },
        onAdFailedToLoad: (_) {
          _rewardedAd = null;
        },
      ),
    );
    return earned;
  }
}
