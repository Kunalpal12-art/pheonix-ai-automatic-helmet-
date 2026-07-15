import 'package:flutter/material.dart';

void main() {
  runApp(const PhoenixAiApp());
}

class PhoenixAiApp extends StatelessWidget {
  const PhoenixAiApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Phoenix AI Dashboard',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF07080D),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFFFFA726), // Gold/Amber accent
          secondary: Color(0xFF00E5FF), // Cyan details
          surface: Color(0xFF0D111C),
        ),
      ),
      home: const DashboardScreen(),
    );
  }
}

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  bool _isRecording = true;
  bool _isListening = false;
  int _batteryLevel = 85;
  int _speed = 65;
  String _networkType = "LTE";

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
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 15.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Header Logo
                _buildHeader(),
                const SizedBox(height: 15),

                // Top Quick Actions row
                _buildQuickActions(),
                const SizedBox(height: 15),

                // Map & Speedometer HUD Section
                Expanded(
                  child: _buildHudSection(),
                ),
                const SizedBox(height: 15),

                // System Status
                _buildSystemStatusCard(),
                const SizedBox(height: 15),

                // Ride Controls
                _buildRideControls(),
                const SizedBox(height: 15),

                // Recent Alerts
                _buildRecentAlerts(),
                const SizedBox(height: 15),

                // Footer Statistics
                _buildFooterStats(),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.local_fire_department, // Represents the Phoenix emblem
              color: Color(0xFFFFA726),
              size: 28,
            ),
            const SizedBox(width: 8),
            Text(
              'PHOENIX AI',
              style: TextStyle(
                fontFamily: 'Orbitron',
                fontSize: 22,
                fontWeight: FontWeight.w900,
                letterSpacing: 2,
                color: const Color(0xFFFFA726),
                shadows: [
                  Shadow(
                    color: const Color(0xFFFFA726).withOpacity(0.3),
                    blurRadius: 10,
                  ),
                ],
              ),
            ),
          ],
        ),
        const Text(
          '— X —',
          style: TextStyle(
            color: Color(0xFFFFA726),
            fontSize: 10,
            letterSpacing: 4,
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
          _buildActionButton("AI Voice\nAssistant", Icons.mic, true),
          _buildActionButton("Accident\nDetection", Icons.settings_backup_restore, false),
          _buildActionButton("Live\nLocation", Icons.location_on, false),
          _buildActionButton("Ride\nRecording", Icons.videocam, false),
          _buildActionButton("Smart\nConnectivity", Icons.wifi, false),
        ],
      ),
    );
  }

  Widget _buildActionButton(String label, IconData icon, bool isActive) {
    final activeColor = const Color(0xFFFFA726);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8.0),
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
            child: Icon(
              icon,
              color: isActive ? activeColor : Colors.white70,
              size: 20,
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
          // Map Background placeholder
          Positioned.fill(
            child: Image.asset(
              'assets/map_placeholder.png', // Fallback local asset name
              fit: BoxFit.cover,
              errorBuilder: (context, _, __) {
                return CustomPaint(
                  painter: MapGridPainter(),
                );
              },
            ),
          ),

          // Speedometer Overlaid on the map
          Positioned(
            top: 20,
            right: 20,
            child: Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: const Color(0xFF07080D).withOpacity(0.8),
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
                    '$_speed',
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

          // Current Location Compass Button
          Positioned(
            top: 20,
            left: 20,
            child: Container(
              padding: const EdgeInsets.all(8),
              decoration: const BoxDecoration(
                shape: BoxShape.circle,
                color: Color(0xFF07080D),
              ),
              child: const Icon(
                Icons.navigation,
                color: Color(0xFF00E5FF),
                size: 20,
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
                  'System Status:',
                  style: TextStyle(
                    color: Colors.white54,
                    fontSize: 12,
                  ),
                ),
                const Text(
                  'Optimal',
                  style: TextStyle(
                    color: Color(0xFF39FF14), // Neon Green
                    fontWeight: FontWeight.bold,
                    fontSize: 18,
                  ),
                ),
                const SizedBox(height: 15),
                _buildStatusRow(Icons.battery_std, 'Battery', '$_batteryLevel%'),
                const SizedBox(height: 8),
                _buildStatusRow(Icons.videocam, 'Camera', _isRecording ? 'On' : 'Standby'),
                const SizedBox(height: 8),
                _buildStatusRow(Icons.cell_tower, 'Network', _networkType),
              ],
            ),
          ),
          Expanded(
            flex: 2,
            child: Image.asset(
              'web/assets/helmet.png',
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

  Widget _buildStatusRow(IconData icon, String label, String value) {
    return Row(
      children: [
        Icon(icon, size: 16, color: const Color(0xFFFFA726)),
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
            'Ride Controls',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              color: Colors.white70,
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _buildControlBtn(
                  label: _isRecording ? 'Stop Rec' : 'Start Recording',
                  icon: _isRecording ? Icons.pause : Icons.play_arrow,
                  bgColor: Colors.white12,
                  textColor: Colors.white,
                  borderColor: const Color(0xFFFFA726),
                  onTap: () {
                    setState(() {
                      _isRecording = !_isRecording;
                    });
                  },
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _buildControlBtn(
                  label: 'SOS',
                  icon: Icons.phone_disabled,
                  bgColor: const Color(0xFFFF3838),
                  textColor: Colors.white,
                  borderColor: Colors.redAccent,
                  onTap: () {
                    // Trigger emergency sequence
                  },
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _buildControlBtn(
                  label: 'AI Mic',
                  icon: _isListening ? Icons.mic : Icons.mic_off,
                  bgColor: const Color(0xFF00E5FF).withOpacity(0.2),
                  textColor: const Color(0xFF00E5FF),
                  borderColor: const Color(0xFF00E5FF),
                  onTap: () {
                    setState(() {
                      _isListening = !_isListening;
                    });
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
    required IconData icon,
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
            Icon(icon, color: textColor, size: 18),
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
          const Icon(Icons.warning, color: Color(0xFFFF3838), size: 18),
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
}

// Custom Painter to draw grid lines representing the map layout in the mockup
class MapGridPainter extends CustomPainter {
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
      ..color = const Color(0xFFFFA726)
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
