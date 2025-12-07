const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// Upload folder search
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// --- Static for HTML/CSS/JS ---
app.use(express.static(path.join(__dirname, 'HTML Documents')));

// --- Static for uploaded images ---
app.use('/uploads', express.static(uploadsDir));

// --- Multer storage config ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

// --- Upload route ---
app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  // URL
  const fileUrl = `/uploads/${req.file.filename}`;

  res.json({ url: fileUrl });
});

// --- Main page route ---
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'HTML Documents', 'WallpaperEngine.html'));
});

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).send('404 - Not Found');
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
