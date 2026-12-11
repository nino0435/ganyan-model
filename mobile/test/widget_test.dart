import 'package:flutter_test/flutter_test.dart';
import 'package:kenter_app/main.dart';

void main() {
  testWidgets('KenterApp renders shell title and 4 navigation tabs', (tester) async {
    await tester.pumpWidget(const KenterApp());
    expect(find.text('KENTER'), findsOneWidget);
    expect(find.text('Bülten'), findsOneWidget);
    expect(find.text('Hazır Kupon'), findsOneWidget);
    expect(find.text('Kupon Yap'), findsOneWidget);
    expect(find.text('Karnem'), findsOneWidget);
  });
}
