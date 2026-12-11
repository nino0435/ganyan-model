import 'dart:convert';

import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Firebase.initializeApp();
  } catch (_) {
    // Native google-services.json / GoogleService-Info.plist eklendiğinde otomatik bağlanır.
  }
  runApp(const KenterApp());
}

class KenterApp extends StatelessWidget {
  const KenterApp({super.key});

  @override
  Widget build(BuildContext context) {
    const bg = Color(0xFFF2F1EC);
    const accent = Color(0xFF0F7A47);
    const ink = Color(0xFF161D18);

    return MaterialApp(
      title: 'KENTER',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: bg,
        colorScheme: ColorScheme.fromSeed(
          seedColor: accent,
          primary: accent,
          surface: Colors.white,
          onSurface: ink,
        ),
        cardTheme: CardThemeData(
          color: Colors.white,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: const BorderSide(color: Color(0xFFDEDBD2)),
          ),
        ),
      ),
      home: const KenterShell(),
    );
  }
}

class KenterShell extends StatefulWidget {
  const KenterShell({super.key});

  @override
  State<KenterShell> createState() => _KenterShellState();
}

class _KenterShellState extends State<KenterShell> {
  int _tab = 0;
  bool _loading = true;
  bool _isPro = false;
  Map<String, dynamic>? _feed;

  @override
  void initState() {
    super.initState();
    _loadFeed();
  }

  Future<void> _loadFeed() async {
    setState(() => _loading = true);
    try {
      final user = FirebaseAuth.instance.currentUser;
      if (user != null) {
        final mSnap = await FirebaseFirestore.instance.doc('members/${user.uid}').get();
        final eSnap = await FirebaseFirestore.instance.doc('entitlements/${user.uid}').get();
        _isPro = (mSnap.exists && mSnap.data()?['active'] == true) || (eSnap.data()?['pro'] == true);
      }
      final docId = _isPro ? 'latest' : 'free_latest';
      final snap = await FirebaseFirestore.instance.doc('feeds/$docId').get();
      final raw = snap.data()?['payload_json'] as String?;
      if (raw != null) {
        _feed = jsonDecode(raw) as Map<String, dynamic>;
      }
    } catch (_) {
      // Çevrimdışı veya yapılandırma bekleniyor
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final races = (_feed?['races'] as List?)?.cast<Map<String, dynamic>>() ?? const [];
    return Scaffold(
      appBar: AppBar(
        title: const Text('KENTER', style: TextStyle(fontWeight: FontWeight.w800, letterSpacing: 1.2)),
        backgroundColor: const Color(0xFFF2F1EC),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: Chip(
              label: Text(_isPro ? 'KENTER Pro' : 'Ücretsiz'),
              backgroundColor: _isPro ? const Color(0x1F0F7A47) : const Color(0xFFECEAE2),
            ),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _tab == 0
              ? _BulletinTab(races: races, isPro: _isPro, onRefresh: _loadFeed)
              : Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Text(
                      _isPro
                          ? 'KENTER Pro aktif — tüm modüller açık.'
                          : 'Bu özellik KENTER Pro abonelerine açıktır. Bülten sekmesinden günlük 3 koşuyu ödüllü reklamla açabilirsiniz.',
                      textAlign: TextAlign.center,
                    ),
                  ),
                ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.flag_outlined), label: 'Bülten'),
          NavigationDestination(icon: Icon(Icons.confirmation_num_outlined), label: 'Hazır Kupon'),
          NavigationDestination(icon: Icon(Icons.add_box_outlined), label: 'Kupon Yap'),
          NavigationDestination(icon: Icon(Icons.bar_chart_outlined), label: 'Karnem'),
        ],
      ),
    );
  }
}

class _BulletinTab extends StatelessWidget {
  final List<Map<String, dynamic>> races;
  final bool isPro;
  final Future<void> Function() onRefresh;

  const _BulletinTab({required this.races, required this.isPro, required this.onRefresh});

  @override
  Widget build(BuildContext context) {
    if (races.isEmpty) {
      return Center(
        child: TextButton(onPressed: onRefresh, child: const Text('Bülteni Yenile')),
      );
    }
    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: races.length,
        itemBuilder: (context, idx) {
          final r = races[idx];
          final unlocked = isPro || r['is_sample'] == true;
          return Card(
            margin: const EdgeInsets.only(bottom: 10),
            child: ListTile(
              title: Text('${r['post'] ?? '--:--'} · ${r['city']} ${r['no']}. Koşu', style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(unlocked ? 'KENTER Analizi açık' : 'KENTER Analizi kilitli · Reklam ile açılabilir'),
              trailing: Icon(unlocked ? Icons.lock_open : Icons.lock_outline),
            ),
          );
        },
      ),
    );
  }
}
