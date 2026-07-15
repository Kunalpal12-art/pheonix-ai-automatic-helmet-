import 'package:flutter/material.dart';
import 'services/bluetooth_service.dart';
import 'services/voice_assistant.dart';
import 'services/sos_service.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const PhoenixApp());
}

class PhoenixApp extends StatelessWidget {
  const PhoenixApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Phoenix AI Dashboard',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF07080D),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFFD4AF37), // Gold Accent
          secondary: Color(0xFF00E5FF), // Cyber Cyan
          surface: Color(0xFF0D111C),
        ),
      ),
      home: const DashboardPage(),
    );
  }
}

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  final BluetoothService _ble = BluetoothService();
  final VoiceAssistantService _voice = VoiceAssistantService();
  final SosService _sos = SosService();

  @override
  void initState() {
    super.initState();
    // Initialize services
    _voice.initSpeech();
    _sos.startCrashMonitoring();

    // Listen to changes to rebuild UI
    _ble.addListener(_updateState);
    _voice.addListener(_updateState);
    _sos.addListener(_updateState);
  }

  void _updateState() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    _ble.removeListener(_updateState);
    _voice.removeListener(_updateState);
    _sos.removeListener(_updateState);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Container(
          decoration: const BoxDecoration(
            gradient: RadialGradient(
              center: Alignment.center,
              radius: 1.2,
              colors: [
                Color(0xFF141A2A),
                Color(0xFF07080D),
              ],
            ),
          ),
          child: Stack(
            children: [
              // High-tech circuit background overlay
              Positioned.fill(
                child: CustomPaint(
                  painter: CircuitBackgroundPainter(),
                ),
              ),

              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 15.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Header Logo with Phoenix Wings
                    _buildHeader(),
                    const SizedBox(height: 15),

                    // Top Action Buttons
                    _buildQuickActions(),
                    const SizedBox(height: 15),

                    // Map & Speedometer Section
                    Expanded(
                      child: _buildHudSection(),
                    ),
                    const SizedBox(height: 15),

                    // System Status Card
                    _buildSystemStatusCard(),
                    const SizedBox(height: 15),

                    // Ride Controls Card
                    _buildRideControls(),
                    const SizedBox(height: 15),

                    // Recent Alerts Card
                    _buildRecentAlerts(),
                    const SizedBox(height: 15),

                    // Footer Stats
                    _buildFooterStats(),
                  ],
                ),
              ),

              // Full Screen SOS Warning Overlay
              if (_sos.isInSosState) _buildSosWarningOverlay(),
              
              // Full Screen Voice Assistant Overlay (when listening)
              if (_voice.isListening) _buildVoiceAssistantOverlay(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Column(
      children: [
        CustomPaint(
          size: const Size(64, 32),
          painter: PhoenixWingsPainter(),
        ),
        const SizedBox(height: 6),
        Text(
          'PHOENIX',
          style: TextStyle(
            fontFamily: 'Orbitron',
            fontSize: 22,
            fontWeight: FontWeight.w900,
            letterSpacing: 2.5,
            color: const Color(0xFFD4AF37),
            shadows: [
              Shadow(
                color: const Color(0xFFD4AF37).withOpacity(0.3),
                blurRadius: 10,
              ),
            ],
          ),
        ),
        const SizedBox(height: 4),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 30,
              height: 1.2,
              color: const Color(0xFFD4AF37).withOpacity(0.6),
            ),
            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 10.0),
              child: Text(
                'X',
                style: TextStyle(
                  color: Color(0xFFD4AF37),
                  fontSize: 12,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1,
                ),
              ),
            ),
            Container(
              width: 30,
              height: 1.2,
              color: const Color(0xFFD4AF37).withOpacity(0.6),
            ),
          ],
        ),
        const SizedBox(height: 6),
        Text(
          '- SMART SAFETY SYSTEMS -',
          style: TextStyle(
            fontFamily: 'Orbitron',
            color: const Color(0xFFD4AF37).withOpacity(0.7),
            fontSize: 8,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.5,
          ),
          textAlign: TextAlign.center,
        ),
      ],
    );
  }

  Widget _buildQuickActions() {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          _buildActionButton("AI Voice\nAssistant", "🎙️", _voice.isListening, () {
            if (_voice.isListening) {
              _voice.stopListening();
            } else {
              _voice.startListening();
            }
          }),
          _buildActionButton("Accident\nDetection", "🛡️", _sos.isInSosState, () {
            _ble.simulateCrash();
          }),
          _buildActionButton("Live\nLocation", "📍", _ble.isConnected, () {}),
          _buildActionButton("Ride\nRecording", "📹", _ble.isCameraRecording, () {
            if (_ble.isConnected) _ble.toggleCamera();
          }),
          _buildActionButton("Smart\nConnectivity", "📶", _ble.isConnected, () {
            if (_ble.isConnected) {
              _ble.disconnect();
            } else {
              _ble.connectToHelmet();
            }
          }),
        ],
      ),
    );
  }

  Widget _buildActionButton(String label, String emoji, bool isActive, VoidCallback onTap) {
    final activeColor = const Color(0xFFD4AF37);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8.0),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(25),
        child: Column(
          children: [
            Container(
              width: 50,
              height: 50,
              decoration: BoxDecoration(
                color: const Color(0xFF0D111C),
                shape: BoxShape.circle,
                border: Border.all(
                  color: isActive ? activeColor : Colors.white10,
                  width: isActive ? 2 : 1,
                ),
                boxShadow: isActive ? [
                  BoxShadow(
                    color: activeColor.withOpacity(0.2),
                    blurRadius: 8,
                    spreadRadius: 2,
                  )
                ] : null,
              ),
              child: Center(
                child: Text(
                  emoji,
                  style: const TextStyle(fontSize: 18),
                ),
              ),
            ),
            const SizedBox(height: 6),
            Text(
              label,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 10,
                color: isActive ? activeColor : Colors.white54,
                height: 1.2,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildHudSection() {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFF0D111C).withOpacity(0.5),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.white10),
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        children: [
          // Symmetrical vector grid painter for HUD Map path
          Positioned.fill(
            child: CustomPaint(
              painter: HudMapPainter(),
            ),
          ),

          // Speedometer Overlaid on Map
          Positioned(
            top: 20,
            right: 20,
            child: Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: const Color(0xFF07080D).withOpacity(0.85),
                border: Border.all(
                  color: const Color(0xFF00E5FF),
                  width: 3,
                ),
                boxShadow: [
                  BoxShadow(
                    color: const Color(0xFF00E5FF).withOpacity(0.2),
                    blurRadius: 10,
                  )
                ],
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    _ble.isConnected ? '65' : '0',
                    style: const TextStyle(
                      fontFamily: 'Orbitron',
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                  const Text(
                    'km/h',
                    style: TextStyle(
                      fontSize: 9,
                      color: Colors.white70,
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Location navigation compass arrow (using emoji)
          Positioned(
            top: 20,
            left: 20,
            child: Container(
              padding: const EdgeInsets.all(8),
              decoration: const BoxDecoration(
                shape: BoxShape.circle,
                color: Color(0xFF07080D),
              ),
              child: const Text(
                '🧭',
                style: TextStyle(fontSize: 16),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSystemStatusCard() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF0D111C),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.white10),
      ),
      child: Row(
        children: [
          Expanded(
            flex: 2,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'SYSTEM STATUS:',
                  style: TextStyle(
                    color: Colors.white54,
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    letterSpacing: 0.5,
                  ),
                ),
                Text(
                  _sos.isInSosState ? 'CRASH ALERT' : 'Optimal',
                  style: TextStyle(
                    color: _sos.isInSosState ? const Color(0xFFFF3838) : const Color(0xFF39FF14),
                    fontWeight: FontWeight.bold,
                    fontSize: 18,
                  ),
                ),
                const SizedBox(height: 15),
                _buildStatusRow('🔋', 'Battery', '${_ble.batteryLevel}%'),
                const SizedBox(height: 8),
                _buildStatusRow(
                  _ble.isCameraRecording ? '🔴' : '📷', 
                  'Camera', 
                  _ble.isCameraRecording ? 'On' : 'Standby'
                ),
                const SizedBox(height: 8),
                _buildStatusRow('📶', 'Network', _ble.isConnected ? 'LTE' : 'Offline'),
              ],
            ),
          ),
          Expanded(
            flex: 2,
            child: Image.asset(
              'assets/helmet.png',
              height: 120,
              fit: BoxFit.contain,
              errorBuilder: (context, _, __) {
                return Container(
                  height: 120,
                  decoration: BoxDecoration(
                    color: Colors.black25,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Center(
                    child: Icon(Icons.motorcycle, size: 50, color: Colors.white24),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusRow(String emoji, String label, String value) {
    return Row(
      children: [
        Text(emoji, style: const TextStyle(fontSize: 14)),
        const SizedBox(width: 8),
        Text(
          '$label: ',
          style: const TextStyle(fontSize: 11, color: Colors.white54),
        ),
        Text(
          value,
          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white),
        ),
      ],
    );
  }

  Widget _buildRideControls() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF0D111C),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.white10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'RIDE CONTROLS',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              color: Colors.white70,
              letterSpacing: 0.5,
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _buildControlBtn(
                  label: _ble.isCameraRecording ? 'Stop Rec' : 'Start Recording',
                  emoji: _ble.isCameraRecording ? '⏹️' : '📹',
                  bgColor: Colors.white12,
                  textColor: Colors.white,
                  borderColor: const Color(0xFFD4AF37),
                  onTap: () {
                    if (_ble.isConnected) _ble.toggleCamera();
                  },
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _buildControlBtn(
                  label: 'SOS',
                  emoji: '🚨',
                  bgColor: const Color(0xFFFF3838).withOpacity(0.15),
                  textColor: Colors.white,
                  borderColor: Colors.redAccent,
                  onTap: () {
                    _ble.simulateCrash();
                  },
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _buildControlBtn(
                  label: 'AI Mic',
                  emoji: '🎙️',
                  bgColor: const Color(0xFF00E5FF).withOpacity(0.15),
                  textColor: const Color(0xFF00E5FF),
                  borderColor: const Color(0xFF00E5FF),
                  onTap: () {
                    if (_voice.isListening) {
                      _voice.stopListening();
                    } else {
                      _voice.startListening();
                    }
                  },
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildControlBtn({
    required String label,
    required String emoji,
    required Color bgColor,
    required Color textColor,
    required Color borderColor,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12),
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: borderColor, width: 1),
        ),
        child: Column(
          children: [
            Text(emoji, style: const TextStyle(fontSize: 18)),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                color: textColor,
                fontSize: 10,
                fontWeight: FontWeight.bold,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRecentAlerts() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: const Color(0xFF0D111C),
        borderRadius: BorderRadius.circular(15),
        border: Border.all(color: const Color(0xFFFF3838).withOpacity(0.3)),
      ),
      child: Row(
        children: [
          const Text('⚠️', style: TextStyle(fontSize: 14)),
          const SizedBox(width: 10),
          const Expanded(
            child: Text(
              'AI Alert: Vehicle in blind spot (30m)',
              style: TextStyle(
                color: Color(0xFFFF3838),
                fontSize: 11,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          Icon(Icons.chevron_right, color: Colors.white.withOpacity(0.3), size: 18),
        ],
      ),
    );
  }

  Widget _buildFooterStats() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        const Text(
          'Estimated Ride Cost: \u20B9350 (2h)',
          style: TextStyle(
            color: Color(0xFF00E5FF),
            fontSize: 11,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(
          'Total Distance: 15km',
          style: TextStyle(
            color: Colors.white.withOpacity(0.5),
            fontSize: 11,
          ),
        ),
      ],
    );
  }

  Widget _buildSosWarningOverlay() {
    return Container(
      color: Colors.black.withOpacity(0.95),
      width: double.infinity,
      height: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 40),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: const Color(0xFFFF3838).withOpacity(0.15),
              border: Border.all(color: const Color(0xFFFF3838), width: 3),
            ),
            child: const Text(
              '⚠️',
              style: TextStyle(fontSize: 60),
            ),
          ),
          const SizedBox(height: 30),
          const Text(
            "ACCIDENT DETECTED",
            style: TextStyle(
              color: Color(0xFFFF3838),
              fontSize: 28,
              fontWeight: FontWeight.bold,
              letterSpacing: 2,
            ),
          ),
          const SizedBox(height: 15),
          const Text(
            "Sending Emergency SOS Alert and your location to rescue contacts in:",
            textAlign: TextAlign.center,
            style: TextStyle(color: Colors.white70, fontSize: 16),
          ),
          const SizedBox(height: 40),
          Text(
            "${_sos.countdownSeconds}",
            style: const TextStyle(
              fontSize: 100,
              fontWeight: FontWeight.bold,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 10),
          const Text(
            "SECONDS",
            style: TextStyle(color: Colors.white30, letterSpacing: 5),
          ),
          const SizedBox(height: 50),
          const Text(
            "Speak \"Cancel\" or tap the button below to abort SOS",
            style: TextStyle(color: Colors.white54, fontStyle: FontStyle.italic),
          ),
          const SizedBox(height: 25),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.white,
              foregroundColor: Colors.black,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
              padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 18),
            ),
            onPressed: () => _sos.cancelSos(),
            child: const Text(
              "I'm Okay - Cancel SOS",
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildVoiceAssistantOverlay() {
    return Container(
      color: Colors.black.withOpacity(0.94),
      width: double.infinity,
      height: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 40),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          // Pulsing Glow voice effect
          Container(
            padding: const EdgeInsets.all(25),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: const Color(0xFF00E5FF).withOpacity(0.15),
              border: Border.all(color: const Color(0xFF00E5FF), width: 3),
              boxShadow: [
                BoxShadow(
                  color: const Color(0xFF00E5FF).withOpacity(0.3),
                  blurRadius: 30,
                  spreadRadius: 5,
                )
              ],
            ),
            child: const Text(
              '🎙️',
              style: TextStyle(fontSize: 60),
            ),
          ),
          const SizedBox(height: 40),
          const Text(
            "Hey Nova",
            style: TextStyle(
              fontSize: 28,
              fontFamily: 'Orbitron',
              fontWeight: FontWeight.bold,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            "How can I assist you, sir?",
            style: TextStyle(color: Color(0xFF00E5FF), fontSize: 15, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 40),
          if (_voice.lastWords.isNotEmpty) ...[
            Text(
              "\"${_voice.lastWords}\"",
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 16,
                fontStyle: FontStyle.italic,
                color: Colors.white70,
              ),
            ),
            const SizedBox(height: 40),
          ],
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.white12,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 12),
              side: const BorderSide(color: Colors.white24),
            ),
            onPressed: () => _voice.stopListening(),
            child: const Text("Dismiss"),
          ),
        ],
      ),
    );
  }
}

// Custom Painter to draw grid lines representing the map layout in the mockup
class HudMapPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = Colors.white.withOpacity(0.04)
      ..strokeWidth = 1.0;

    final step = 20.0;
    for (double i = 0; i < size.width; i += step) {
      canvas.drawLine(Offset(i, 0), Offset(i, size.height), paint);
    }
    for (double i = 0; i < size.height; i += step) {
      canvas.drawLine(Offset(0, i), Offset(size.width, i), paint);
    }

    // Draw route path line
    final routePaint = Paint()
      ..color = const Color(0xFF00E5FF)
      ..strokeWidth = 3.0
      ..style = PaintingStyle.stroke;

    final path = Path()
      ..moveTo(20, size.height - 40)
      ..lineTo(size.width / 2 - 20, size.height / 2 + 20)
      ..lineTo(size.width / 2 + 40, size.height / 2 - 20)
      ..lineTo(size.width - 40, 40);

    canvas.drawPath(path, routePaint);

    // Draw location arrow
    final arrowPaint = Paint()
      ..color = const Color(0xFFD4AF37)
      ..style = PaintingStyle.fill;

    final arrowPath = Path()
      ..moveTo(size.width / 2 + 40, size.height / 2 - 20)
      ..lineTo(size.width / 2 + 32, size.height / 2 - 10)
      ..lineTo(size.width / 2 + 48, size.height / 2 - 10)
      ..close();

    canvas.drawPath(arrowPath, arrowPaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// Custom Painter to draw golden Phoenix wing logo emblem in header
class PhoenixWingsPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFFD4AF37)
      ..style = PaintingStyle.fill;

    final path = Path();
    
    // Draw left wing feathers (symmetrical curve)
    path.moveTo(size.width / 2, size.height * 0.85); // Center bottom
    path.cubicTo(
      size.width * 0.35, size.height * 0.9, 
      size.width * 0.1, size.height * 0.7, 
      0, size.height * 0.2
    );
    path.cubicTo(
      size.width * 0.2, size.height * 0.45, 
      size.width * 0.35, size.height * 0.45, 
      size.width / 2, size.height * 0.5
    );
    
    // Draw right wing feathers
    path.moveTo(size.width / 2, size.height * 0.85); // Center bottom
    path.cubicTo(
      size.width * 0.65, size.height * 0.9, 
      size.width * 0.9, size.height * 0.7, 
      size.width, size.height * 0.2
    );
    path.cubicTo(
      size.width * 0.8, size.height * 0.45, 
      size.width * 0.65, size.height * 0.45, 
      size.width / 2, size.height * 0.5
    );

    // Center bird head/crest details
    path.moveTo(size.width / 2, size.height * 0.2);
    path.lineTo(size.width * 0.46, size.height * 0.42);
    path.lineTo(size.width * 0.54, size.height * 0.42);
    path.close();

    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// Custom Painter to draw high-tech circuit board tracks in background
class CircuitBackgroundPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFF00E5FF).withOpacity(0.06)
      ..strokeWidth = 1.2
      ..style = PaintingStyle.stroke;

    final dotPaint = Paint()
      ..color = const Color(0xFF00E5FF).withOpacity(0.12)
      ..style = PaintingStyle.fill;

    // Track line 1 (Left Area)
    final path1 = Path()
      ..moveTo(size.width * 0.08, 0)
      ..lineTo(size.width * 0.08, size.height * 0.35)
      ..lineTo(size.width * 0.22, size.height * 0.49)
      ..lineTo(size.width * 0.22, size.height);
    canvas.drawPath(path1, paint);
    canvas.drawCircle(Offset(size.width * 0.08, size.height * 0.25), 3, dotPaint);

    // Track line 2 (Right Area)
    final path2 = Path()
      ..moveTo(size.width * 0.92, 0)
      ..lineTo(size.width * 0.92, size.height * 0.42)
      ..lineTo(size.width * 0.78, size.height * 0.56)
      ..lineTo(size.width * 0.78, size.height);
    canvas.drawPath(path2, paint);
    canvas.drawCircle(Offset(size.width * 0.78, size.height * 0.72), 3, dotPaint);

    // Track line 3 (Middle diagonal split)
    final path3 = Path()
      ..moveTo(size.width * 0.48, 0)
      ..lineTo(size.width * 0.48, size.height * 0.12)
      ..lineTo(size.width * 0.32, size.height * 0.28)
      ..lineTo(size.width * 0.32, size.height * 0.75)
      ..lineTo(size.width * 0.55, size.height * 0.98)
      ..lineTo(size.width * 0.55, size.height);
    canvas.drawPath(path3, paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
