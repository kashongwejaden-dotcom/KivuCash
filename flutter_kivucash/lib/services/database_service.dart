import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import '../models/transaction_model.dart';

class DatabaseService {
  static final DatabaseService _instance = DatabaseService._internal();
  static Database? _database;

  factory DatabaseService() => _instance;

  DatabaseService._internal();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    String path = join(await getDatabasesPath(), 'kivucash.db');
    return await openDatabase(
      path,
      version: 2,
      onUpgrade: (db, oldVersion, newVersion) async {
        if (oldVersion < 2) {
          await db.execute(
            'CREATE TABLE vouchers(voucherId TEXT PRIMARY KEY, amount REAL, timestamp INTEGER)',
          );
        }
      },
      onCreate: (db, version) async {
        await db.execute(
          'CREATE TABLE transactions(id TEXT PRIMARY KEY, senderPublicKey TEXT, receiverPublicKey TEXT, amount REAL, timestamp INTEGER, signature TEXT)',
        );
        await db.execute(
          'CREATE TABLE vouchers(voucherId TEXT PRIMARY KEY, amount REAL, timestamp INTEGER)',
        );
      },
    );
  }

  Future<void> insertTransaction(TransactionModel tx) async {
    final db = await database;
    await db.insert(
      'transactions',
      tx.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  Future<List<TransactionModel>> getAllTransactions() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('transactions', orderBy: 'timestamp DESC');
    return List.generate(maps.length, (i) => TransactionModel.fromMap(maps[i]));
  }

  Future<void> insertVoucher(String voucherId, double amount) async {
    final db = await database;
    await db.insert(
      'vouchers',
      {
        'voucherId': voucherId,
        'amount': amount,
        'timestamp': DateTime.now().millisecondsSinceEpoch,
      },
      conflictAlgorithm: ConflictAlgorithm.fail,
    );
  }

  Future<bool> isVoucherUsed(String voucherId) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'vouchers',
      where: 'voucherId = ?',
      whereArgs: [voucherId],
    );
    return maps.isNotEmpty;
  }

  Future<double> getBalance(String publicKey) async {
    final db = await database;
    
    // Sum received transactions
    final receivedResult = await db.rawQuery(
      'SELECT SUM(amount) as total FROM transactions WHERE receiverPublicKey = ?',
      [publicKey],
    );
    double received = (receivedResult.first['total'] as num?)?.toDouble() ?? 0.0;

    // Sum sent transactions
    final sentResult = await db.rawQuery(
      'SELECT SUM(amount) as total FROM transactions WHERE senderPublicKey = ?',
      [publicKey],
    );
    double sent = (sentResult.first['total'] as num?)?.toDouble() ?? 0.0;

    // Sum redeemed vouchers
    final voucherResult = await db.rawQuery('SELECT SUM(amount) as total FROM vouchers');
    double vouchers = (voucherResult.first['total'] as num?)?.toDouble() ?? 0.0;

    return 1000.0 + received + vouchers - sent; 
  }
}
