import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/database_service.dart';
import '../services/crypto_service.dart';
import './send_screen.dart';
import './receive_screen.dart';
import './recharge_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  double _balance = 0.0;
  String _publicKey = "";
  final _db = DatabaseService();
  final _crypto = CryptoService();

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    final pubKey = await _crypto.getPublicKey();
    final balance = await _db.getBalance(pubKey);
    setState(() {
      _publicKey = pubKey;
      _balance = balance;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("KivuCash Wallet")),
      body: RefreshIndicator(
        onRefresh: _loadData,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              const SizedBox(height: 40),
              const Text("Current Balance", style: TextStyle(fontSize: 16, color: Colors.grey)),
              Text("${_balance.toStringAsFixed(2)} DoK", style: const TextStyle(fontSize: 48, fontWeight: FontWeight.bold)),
              const SizedBox(height: 40),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.grey[200],
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Column(
                  children: [
                    const Text("Your Public ID", style: TextStyle(fontWeight: FontWeight.bold)),
                    const SizedBox(height: 8),
                    SelectableText(_publicKey, style: const TextStyle(fontFamily: 'monospace', fontSize: 12), textAlign: TextAlign.center),
                  ],
                ),
              ),
              const SizedBox(height: 60),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _ActionButton(
                    icon: Icons.send,
                    label: "Send",
                    color: Colors.blue,
                    onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const SendScreen())).then((_) => _loadData()),
                  ),
                  _ActionButton(
                    icon: Icons.download,
                    label: "Receive",
                    color: Colors.green,
                    onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ReceiveScreen())).then((_) => _loadData()),
                  ),
                  _ActionButton(
                    icon: Icons.add_card,
                    label: "Recharge",
                    color: Colors.orange,
                    onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const RechargeScreen())).then((_) => _loadData()),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onPressed;

  const _ActionButton({required this.icon, required this.label, required this.color, required this.onPressed});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        ElevatedButton(
          onPressed: onPressed,
          style: ElevatedButton.styleFrom(
            backgroundColor: color,
            foregroundColor: Colors.white,
            shape: const CircleBorder(),
            padding: const EdgeInsets.all(24),
          ),
          child: Icon(icon, size: 32),
        ),
        const SizedBox(height: 8),
        Text(label, style: const TextStyle(fontWeight: FontWeight.bold)),
      ],
    );
  }
}
