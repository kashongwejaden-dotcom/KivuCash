import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import './screens/home_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const KivuCashApp());
}

class KivuCashApp extends StatelessWidget {
  const KivuCashApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'KivuCash',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.blue),
        useMaterial3: true,
        fontFamily: 'sans-serif',
      ),
      home: const HomeScreen(),
    );
  }
}
