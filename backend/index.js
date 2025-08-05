const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// In-memory storage for team progress
const teams = {};

// Updated Cloud & DevOps Challenges
const challenges = [
  {
    id: 1,
    question: `Your CI/CD pipeline is broken. Here’s the GitHub Actions YAML:\n\nname: build\non push\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v2\n\nFix the syntax issue so that GitHub Actions triggers correctly.`,
    answer: "name: build\non: push"
  },
  {
    id: 2,
    question: `Your AWS VPC has a misconfigured subnet. Here's the CIDR block:\n\nVPC: 10.0.0.0/16\nSubnet: 10.0.300.0/24\n\nFix the subnet CIDR to be valid within the VPC range.`,
    answer: "10.0.1.0/24"
  },
  {
    id: 3,
    question: `Your Dockerfile is failing at build time:\n\nFROM node:18\nCOPY . .\nCMD ["node", "app.js"]\n\nFix the Dockerfile so it installs dependencies before running the app.`,
    answer: "FROM node:18\nCOPY . .\nRUN npm install\nCMD [\"node\", \"app.js\"]"
  },
  {
    id: 4,
    question: `Your application crashed after deployment. Here are the logs:\n\n[ERROR] Out of memory\n[ERROR] Java heap space exceeded\n[INFO] Instance type: t2.micro\n\nWhat's the likely root cause?`,
    answer: "EC2 instance memory leak"
  },
  {
    id: 5,
    question: `Your Terraform code is failing to apply:\n\nresource aws_instance web {\n  ami           = "ami-0abcdef1234567890"\n  instance_type = "t2.micro"\n}\n\nFix the syntax issue.`,
    answer: "resource \"aws_instance\" \"web\""
  }
];

// Team login
app.post('/api/login', (req, res) => {
  const { teamName } = req.body;
  if (!teamName) return res.status(400).json({ error: 'Missing teamName' });
  teams[teamName] = { currentRoom: 1 };
  res.json({ success: true });
});

// Get current room's challenge
app.get('/api/room/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const challenge = challenges.find(c => c.id === id);
  if (!challenge) return res.status(404).json({ error: 'Room not found' });
  res.json({ question: challenge.question });
});

// Validate submitted answer
app.post('/api/submit', (req, res) => {
  const { teamName, answer } = req.body;
  const team = teams[teamName];
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const currentChallenge = challenges.find(c => c.id === team.currentRoom);
  if (!currentChallenge) return res.status(404).json({ error: 'No challenge for this room' });

  // Normalize both answer and input for validation
  const normalize = str => str.replace(/\s+/g, '').toLowerCase();
  const isCorrect = normalize(answer) === normalize(currentChallenge.answer);

  if (isCorrect) {
    team.currentRoom++;
    res.json({ correct: true, nextRoom: team.currentRoom });
  } else {
    res.json({ correct: false });
  }
});

app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
