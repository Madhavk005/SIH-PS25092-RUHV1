import { NextResponse } from 'next/server';

// Generates a random availability status to simulate realtime data
const getRandomStatus = () => {
  const statuses = ['Online Now', 'In a Session', 'Offline', 'Available in 30m'];
  const weights = [0.4, 0.3, 0.2, 0.1]; // 40% chance of being online
  
  const random = Math.random();
  let sum = 0;
  for (let i = 0; i < weights.length; i++) {
    sum += weights[i];
    if (random <= sum) return statuses[i];
  }
  return statuses[0];
};

export async function GET() {
  const doctors = [
    {
      id: "doc_001",
      name: "Dr. Deepak Sharma",
      specialty: "Pediatrician",
      experience: "17 years",
      languages: ["English", "Hindi"],
      rating: 4.7,
      reviews: 597,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_001",
      fee: "₹500/session",
      location: "Vaishali Nagar, Jaipur"
    },
    {
      id: "doc_002",
      name: "Dr. Chitra Soni",
      specialty: "Gynecologist/Obstetrician",
      experience: "16 years",
      languages: ["English", "Hindi"],
      rating: 3.8,
      reviews: 21,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_002",
      fee: "₹400/session",
      location: "Nirman Nagar, Jaipur"
    },
    {
      id: "doc_003",
      name: "Dr. Sunil Agarwal",
      specialty: "Pediatrician",
      experience: "16 years",
      languages: ["English", "Hindi"],
      rating: 5.0,
      reviews: 668,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_003",
      fee: "₹500/session",
      location: "Vaishali Nagar, Jaipur"
    },
    {
      id: "doc_004",
      name: "Dr. Vatsala Bhagat",
      specialty: "Gynecologist/Obstetrician",
      experience: "18 years",
      languages: ["English", "Hindi"],
      rating: 5.0,
      reviews: 4,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_004",
      fee: "₹500/session",
      location: "Heerapura, Jaipur"
    },
    {
      id: "doc_005",
      name: "Dr. Alok Choudhary",
      specialty: "Pediatrician",
      experience: "21 years",
      languages: ["English", "Hindi"],
      rating: 3.8,
      reviews: 117,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_005",
      fee: "₹500/session",
      location: "Vaishali Nagar, Jaipur"
    },
    {
      id: "doc_006",
      name: "Dr. Shweta Gupta",
      specialty: "Gynecologist/Obstetrician",
      experience: "26 years",
      languages: ["English", "Hindi"],
      rating: 4.5,
      reviews: 10,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_006",
      fee: "₹400/session",
      location: "Pratap Nagar, Jaipur"
    },
    {
      id: "doc_007",
      name: "Dr. V. Jina Das",
      specialty: "Internal Medicine",
      experience: "49 years",
      languages: ["English", "Hindi"],
      rating: 4.1,
      reviews: 11,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_007",
      fee: "₹1,000/session",
      location: "Jagatpura Road, Jaipur"
    },
    {
      id: "doc_008",
      name: "Dr. Seema Sharma",
      specialty: "Gynecologist/Obstetrician",
      experience: "28 years",
      languages: ["English", "Hindi"],
      rating: 5.0,
      reviews: 2,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_008",
      fee: "₹400/session",
      location: "Pratap Nagar, Jaipur"
    },
    {
      id: "doc_009",
      name: "Dr. Mohit Poddar",
      specialty: "Pediatrician",
      experience: "20 years",
      languages: ["English", "Hindi"],
      rating: 5.0,
      reviews: 34,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_009",
      fee: "₹600/session",
      location: "Vaishali Nagar, Jaipur"
    },
    {
      id: "doc_010",
      name: "Dr. Jagveer Singh",
      specialty: "Pediatrician, Pediatric Neurology",
      experience: "17 years",
      languages: ["English", "Hindi"],
      rating: 4.6,
      reviews: 89,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_010",
      fee: "₹500/session",
      location: "Vaishali Nagar, Jaipur"
    },
    {
      id: "doc_011",
      name: "Thanvi Neuropsychiatry Centre",
      specialty: "Neuropsychiatry, Psychotherapy",
      experience: "26 years",
      languages: ["English", "Hindi"],
      rating: 4.8,
      reviews: 712,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_011",
      fee: "₹1,500/session",
      location: "Shyam Nagar, Jaipur"
    },
    {
      id: "doc_012",
      name: "Dr. Sushma Agrawal",
      specialty: "Gynecologist/Obstetrician",
      experience: "26 years",
      languages: ["English", "Hindi"],
      rating: 4.7,
      reviews: 34,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_012",
      fee: "₹400/session",
      location: "Jagatpura Road, Jaipur"
    },
    {
      id: "doc_013",
      name: "Dr. Asha Susawat",
      specialty: "Gynecologist/Obstetrician",
      experience: "17 years",
      languages: ["English", "Hindi"],
      rating: 4.8,
      reviews: 38,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_013",
      fee: "₹400/session",
      location: "Pratap Nagar, Jaipur"
    },
    {
      id: "doc_014",
      name: "Dr. Anju Soni",
      specialty: "Gynecologist/Obstetrician",
      experience: "46 years",
      languages: ["English", "Hindi"],
      rating: 2.5,
      reviews: 4,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_014",
      fee: "₹700/session",
      location: "Jawahar Lal Nehru Marg, Jaipur"
    },
    {
      id: "doc_015",
      name: "Dr. Anil Vaidya",
      specialty: "General Physician",
      experience: "36 years",
      languages: ["English", "Hindi"],
      rating: 5.0,
      reviews: 2,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_015",
      fee: "₹1,000/session",
      location: "Jagatpura Road, Jaipur"
    },
    {
      id: "doc_016",
      name: "Dr. Jyotika Singh",
      specialty: "Gynecologist/Obstetrician",
      experience: "15 years",
      languages: ["English", "Hindi"],
      rating: 4.9,
      reviews: 45,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_016",
      fee: "₹500/session",
      location: "Vaishali Nagar, Jaipur"
    },
    {
      id: "doc_017",
      name: "Dr. Shubhra Singh",
      specialty: "Gynecologist/Obstetrician",
      experience: "18 years",
      languages: ["English", "Hindi"],
      rating: 5.0,
      reviews: 32,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_017",
      fee: "₹400/session",
      location: "Pratap Nagar, Jaipur"
    },
    {
      id: "doc_018",
      name: "Dr. Mani Kant Kothari",
      specialty: "Internal Medicine",
      experience: "46 years",
      languages: ["English", "Hindi"],
      rating: 4.0,
      reviews: 1,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_018",
      fee: "₹600/session",
      location: "Jawahar Lal Nehru Marg, Jaipur"
    },
    {
      id: "doc_019",
      name: "Dr. Surendra Agrawal",
      specialty: "General Physician",
      experience: "26 years",
      languages: ["English", "Hindi"],
      rating: 4.1,
      reviews: 11,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_019",
      fee: "₹400/session",
      location: "Jagatpura Road, Jaipur"
    },
    {
      id: "doc_020",
      name: "Dr. Devendra Kumar Sharma",
      specialty: "Pediatrician",
      experience: "16 years",
      languages: ["English", "Hindi"],
      rating: 4.8,
      reviews: 27,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_020",
      fee: "₹500/session",
      location: "Vaishali Nagar, Jaipur"
    },
    {
      id: "doc_021",
      name: "Dr. Ananth Padmanaban",
      specialty: "General Physician",
      experience: "45 years",
      languages: ["English", "Hindi"],
      rating: 1.5,
      reviews: 10,
      availability: getRandomStatus(),
      imageUrl: "https://i.pravatar.cc/150?u=doc_021",
      fee: "₹1,000/session",
      location: "Jagatpura Road, Jaipur"
    }
  ];

  return NextResponse.json(doctors, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, max-age=0', // Prevent caching so status changes on refresh
    },
  });
}
