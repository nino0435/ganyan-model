import 'package:flutter/foundation.dart';
import 'package:purchases_flutter/purchases_flutter.dart';

class SubscriptionService {
  static String get _apiKey => defaultTargetPlatform == TargetPlatform.iOS
      ? const String.fromEnvironment('RC_APPLE_API_KEY', defaultValue: '')
      : const String.fromEnvironment('RC_GOOGLE_API_KEY', defaultValue: '');

  bool _configured = false;

  Future<void> configure(String? firebaseUid) async {
    if (_apiKey.isEmpty) return;
    if (!_configured) {
      await Purchases.configure(PurchasesConfiguration(_apiKey)..appUserID = firebaseUid);
      _configured = true;
    } else if (firebaseUid != null) {
      await Purchases.logIn(firebaseUid);
    }
  }

  Future<void> logout() async {
    if (!_configured) return;
    await Purchases.logOut();
  }

  Future<List<Package>> getPackages() async {
    if (!_configured) return const [];
    final offerings = await Purchases.getOfferings();
    return offerings.current?.availablePackages ?? const [];
  }

  Future<bool> purchasePackage(Package pkg) async {
    if (!_configured) return false;
    final res = await Purchases.purchase(PurchaseParams.package(pkg));
    return res.customerInfo.entitlements.active.containsKey('pro');
  }

  Future<bool> restorePurchases() async {
    if (!_configured) return false;
    final info = await Purchases.restorePurchases();
    return info.entitlements.active.containsKey('pro');
  }
}
