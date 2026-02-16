
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_generative_ai/google_generative_ai.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:flutter_animate/flutter_animate.dart';

// --- Models ---

class StoryRecommendation {
  final String title;
  final String creator;
  final String description;
  final String reason;
  final List<String> genre;
  final List<String> mood;
  final int matchScore;

  StoryRecommendation({
    required this.title,
    required this.creator,
    required this.description,
    required this.reason,
    required this.genre,
    required this.mood,
    required this.matchScore,
  });

  factory StoryRecommendation.fromJson(Map<String, dynamic> json) {
    return StoryRecommendation(
      title: json['title'] ?? '',
      creator: json['creator'] ?? '',
      description: json['description'] ?? '',
      reason: json['reason'] ?? '',
      genre: List<String>.from(json['genre'] ?? []),
      mood: List<String>.from(json['mood'] ?? []),
      matchScore: (json['matchScore'] ?? 0).toInt(),
    );
  }
}

class RecommendationResponse {
  final List<StoryRecommendation> books;
  final List<StoryRecommendation> dramas;

  RecommendationResponse({required this.books, required this.dramas});

  factory RecommendationResponse.fromJson(Map<String, dynamic> json) {
    return RecommendationResponse(
      books: (json['books'] as List?)?.map((e) => StoryRecommendation.fromJson(e)).toList() ?? [],
      dramas: (json['dramas'] as List?)?.map((e) => StoryRecommendation.fromJson(e)).toList() ?? [],
    );
  }
}

// --- Constants ---

const List<String> kGenres = [
  "Sci-Fi", "Fantasy", "Mystery", "Thriller", "Romance", 
  "Historical", "Horror", "Comedy", "Drama", "Action", 
  "Slice of Life", "Cyberpunk", "Dystopian"
];

const List<String> kMoods = [
  "Uplifting", "Melancholy", "Suspenseful", "Relaxing", 
  "Dark", "Whimsical", "Heartbreaking", "Intense", 
  "Inspirational", "Cozy", "Gritty"
];

// --- Services ---

class GeminiService {
  // Assuming the API key is passed via environment or available globally
  static const String _apiKey = String.fromEnvironment('API_KEY');

  Future<RecommendationResponse> getRecommendations({
    required List<String> genres,
    required List<String> moods,
    required String favorites,
    required String format,
  }) async {
    final model = GenerativeModel(
      model: 'gemini-3-flash-preview',
      apiKey: _apiKey,
      generationConfig: GenerationConfig(
        responseMimeType: 'application/json',
      ),
    );

    final prompt = '''Suggest high-quality books and dramas based on:
      - Genres: ${genres.join(', ')}
      - Moods: ${moods.join(', ')}
      - Favorites: $favorites
      - Format: $format

      Return JSON with 'books' and 'dramas' arrays. Each item must have:
      title, creator, description, reason, genre (list), mood (list), matchScore (int).''';

    final response = await model.generateContent([Content.text(prompt)]);
    final text = response.text;
    
    if (text == null) throw Exception('Empty response from AI');
    
    return RecommendationResponse.fromJson(jsonDecode(text));
  }
}

// --- UI Widgets ---

void main() {
  runApp(const MuseAIApp());
}

class MuseAIApp extends StatelessWidget {
  const MuseAIApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'MuseAI',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF4F46E5),
          brightness: Brightness.light,
        ),
        textTheme: GoogleFonts.interTextTheme(),
      ),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final GeminiService _service = GeminiService();
  final TextEditingController _favController = TextEditingController();
  
  List<String> _selectedGenres = [];
  List<String> _selectedMoods = [];
  String _selectedFormat = 'both';
  
  RecommendationResponse? _results;
  bool _isLoading = false;
  String? _error;

  Future<void> _generate() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final res = await _service.getRecommendations(
        genres: _selectedGenres,
        moods: _selectedMoods,
        favorites: _favController.text,
        format: _selectedFormat,
      );
      setState(() => _results = res);
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: CustomScrollView(
        slivers: [
          _buildAppBar(),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: _results == null ? _buildForm() : _buildResults(),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAppBar() {
    return SliverAppBar(
      expandedHeight: 240.0,
      floating: false,
      pinned: true,
      backgroundColor: const Color(0xFF0F172A),
      flexibleSpace: FlexibleSpaceBar(
        centerTitle: true,
        title: Text(
          'MuseAI',
          style: GoogleFonts.playfairDisplay(
            fontWeight: FontWeight.bold,
            color: Colors.white,
          ),
        ),
        background: Stack(
          fit: StackFit.expand,
          children: [
            Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF0F172A), Color(0xFF1E293B)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
            ),
            Center(
              child: Opacity(
                opacity: 0.1,
                child: const Icon(Icons.auto_awesome, size: 200, color: Colors.white),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildForm() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _sectionHeader('Select Favorite Genres', Icons.auto_awesome),
        Wrap(
          spacing: 8,
          children: kGenres.map((g) => FilterChip(
            label: Text(g),
            selected: _selectedGenres.contains(g),
            onSelected: (val) {
              setState(() => val ? _selectedGenres.add(g) : _selectedGenres.remove(g));
            },
          )).toList(),
        ),
        const SizedBox(height: 24),
        
        _sectionHeader('Current Mood', Icons.face_retouching_natural),
        Wrap(
          spacing: 8,
          children: kMoods.map((m) => FilterChip(
            label: Text(m),
            selected: _selectedMoods.contains(m),
            onSelected: (val) {
              setState(() => val ? _selectedMoods.add(m) : _selectedMoods.remove(m));
            },
          )).toList(),
        ),
        const SizedBox(height: 24),

        _sectionHeader('Known Favorites', Icons.favorite_border),
        TextField(
          controller: _favController,
          maxLines: 3,
          decoration: InputDecoration(
            hintText: 'List some books or dramas you already love...',
            filled: true,
            fillColor: Colors.white,
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
          ),
        ),
        const SizedBox(height: 32),

        SizedBox(
          width: double.infinity,
          height: 60,
          child: ElevatedButton.icon(
            onPressed: _isLoading ? null : _generate,
            icon: _isLoading 
              ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2))
              : const Icon(Icons.magic_button),
            label: Text(_isLoading ? 'Brewing...' : 'Get Recommendations'),
            style: ElevatedButton.styleFrom(
              backgroundColor: Theme.of(context).colorScheme.primary,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            ),
          ),
        ),
      ],
    ).animate().fadeIn(duration: 600.ms);
  }

  Widget _buildResults() {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Your Matches', style: GoogleFonts.playfairDisplay(fontSize: 28, fontWeight: FontWeight.bold)),
            TextButton.icon(
              onPressed: () => setState(() => _results = null),
              icon: const Icon(Icons.refresh),
              label: const Text('Reset'),
            ),
          ],
        ),
        const SizedBox(height: 16),
        if (_results!.books.isNotEmpty) ...[
          _sectionHeader('Books', Icons.book),
          ..._results!.books.map((b) => _RecommendationTile(item: b, type: 'Book')),
        ],
        if (_results!.dramas.isNotEmpty) ...[
          const SizedBox(height: 24),
          _sectionHeader('Dramas', Icons.tv),
          ..._results!.dramas.map((d) => _RecommendationTile(item: d, type: 'Drama')),
        ],
      ],
    );
  }

  Widget _sectionHeader(String title, IconData icon) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 12),
      child: Row(
        children: [
          Icon(icon, size: 20, color: Theme.of(context).colorScheme.primary),
          const SizedBox(width: 8),
          Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}

class _RecommendationTile extends StatelessWidget {
  final StoryRecommendation item;
  final String type;

  const _RecommendationTile({required this.item, required this.type});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(24),
        side: BorderSide(color: Colors.grey.shade200),
      ),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: type == 'Book' ? Colors.indigo.shade50 : Colors.rose.shade50,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    type.toUpperCase(),
                    style: TextStyle(
                      fontSize: 10, 
                      fontWeight: FontWeight.bold, 
                      color: type == 'Book' ? Colors.indigo : Colors.rose
                    ),
                  ),
                ),
                Row(
                  children: [
                    const Icon(Icons.star, size: 16, color: Colors.amber),
                    Text(' ${item.matchScore}% Match', style: const TextStyle(fontWeight: FontWeight.bold)),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 12),
            Text(item.title, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            Text('by ${item.creator}', style: TextStyle(color: Colors.grey.shade600, fontStyle: FontStyle.italic)),
            const SizedBox(height: 12),
            Text(item.description, maxLines: 3, overflow: TextOverflow.ellipsis),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey.shade50,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('WHY YOU\'LL LOVE IT', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.blueGrey)),
                  const SizedBox(height: 4),
                  Text(item.reason, style: const TextStyle(fontSize: 13)),
                ],
              ),
            ),
          ],
        ),
      ),
    ).animate().slideY(begin: 0.1, end: 0, duration: 400.ms).fadeIn();
  }
}
