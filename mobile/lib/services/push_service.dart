import 'package:firebase_messaging/firebase_messaging.dart';

class PushService {
  final FirebaseMessaging _messaging = FirebaseMessaging.instance;

  Future<void> syncProPushSubscription({required bool isPro, required void Function(String raceId) onOpenRace}) async {
    final settings = await _messaging.requestPermission(alert: true, badge: true, sound: true);
    if (settings.authorizationStatus == AuthorizationStatus.denied) return;

    if (isPro) {
      await _messaging.subscribeToTopic('pro_live_value');
    } else {
      await _messaging.unsubscribeFromTopic('pro_live_value');
    }

    FirebaseMessaging.onMessageOpenedApp.listen((msg) {
      final rid = msg.data['raceId']?.toString();
      if (rid != null && rid.isNotEmpty) onOpenRace(rid);
    });
  }
}
