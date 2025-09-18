
import { MCQ } from '../types';

export const sampleMcqData: Record<string, MCQ[]> = {
  "chapter1": [
    { id: "c1q1", question: "What is 2 + 2?", options: ["3", "4", "5", "6"], answer: 1, explanation: "2 + 2 equals 4." },
    { id: "c1q2", question: "What is the capital of France?", options: ["Berlin", "Madrid", "Paris", "Rome"], answer: 2, explanation: "Paris is the capital of France." },
    { id: "c1q3", question: "Which planet is known as the Red Planet?", options: ["Earth", "Mars", "Jupiter", "Venus"], answer: 1, explanation: "Mars is often called the Red Planet due to its reddish appearance." },
    { id: "c1q4", question: "What is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3, explanation: "The Pacific Ocean is the largest and deepest of Earth's five oceans." },
    { id: "c1q5", question: "Who wrote 'Hamlet'?", options: ["Charles Dickens", "William Shakespeare", "Leo Tolstoy", "Mark Twain"], answer: 1, explanation: "William Shakespeare is the author of the play 'Hamlet'." },
  ],
  "chapter2": [
    { id: "c2q1", question: "What is the chemical symbol for water?", options: ["O2", "CO2", "H2O", "NaCl"], answer: 2, explanation: "H2O represents two hydrogen atoms and one oxygen atom." },
    { id: "c2q2", question: "How many continents are there?", options: ["5", "6", "7", "8"], answer: 2, explanation: "There are seven continents: Asia, Africa, North America, South America, Antarctica, Europe, and Australia." },
    { id: "c2q3", question: "What is the tallest mammal?", options: ["Elephant", "Giraffe", "Whale", "Hippo"], answer: 1, explanation: "The giraffe is the tallest mammal in the world." },
    { id: "c2q4", question: "What is the hardest natural substance on Earth?", options: ["Gold", "Iron", "Diamond", "Quartz"], answer: 2, explanation: "Diamond is the hardest known natural material." },
    { id: "c2q5", question: "Which is the smallest country in the world?", options: ["Monaco", "Nauru", "Vatican City", "Tuvalu"], answer: 2, explanation: "Vatican City is the smallest independent state in the world." },
  ],
  "chapter3": [
    { id: "c3q1", question: "What is the main ingredient in guacamole?", options: ["Tomato", "Avocado", "Onion", "Pepper"], answer: 1, explanation: "Avocado is the primary ingredient in guacamole." },
    { id: "c3q2", question: "Who painted the Mona Lisa?", options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Claude Monet"], answer: 2, explanation: "Leonardo da Vinci painted the Mona Lisa." },
    { id: "c3q3", question: "What does 'CPU' stand for?", options: ["Central Processing Unit", "Computer Personal Unit", "Central Processor Unit", "Control Processing Unit"], answer: 0, explanation: "CPU stands for Central Processing Unit." },
    { id: "c3q4", question: "In which year did the Titanic sink?", options: ["1905", "1912", "1918", "1923"], answer: 1, explanation: "The RMS Titanic sank in the early morning hours of 15 April 1912." },
    { id: "c3q5", question: "What is the currency of Japan?", options: ["Yuan", "Won", "Yen", "Ringgit"], answer: 2, explanation: "The official currency of Japan is the Yen." },
  ]
};
