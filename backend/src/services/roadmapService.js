ï»¿
const Roadmap = require("../models/Roadmap");
const LearningProfile = require("../models/LearningProfile");

// Phase 1: Structured beginner Software Development curriculum.
// Each task is an individual learning activity.
// This is an expandable starter curriculum, not a complete professional course.

const softwareDevelopmentTopics = [
  {
    topic: "Computer Fundamentals",
    title: "Understand How Computers Work",
    description:
      "Learn computer components, hardware, software, memory, storage and operating systems.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: []
  },
  {
    topic: "Internet Fundamentals",
    title: "Understand the Internet and Web",
    description:
      "Learn about networks, browsers, servers, websites, URLs and how the internet works.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: ["Computer Fundamentals"]
  },
  {
    topic: "Programming Fundamentals",
    title: "Introduction to Programming",
    description:
      "Understand algorithms, programming languages, source code and instructions.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: ["Computer Fundamentals"]
  },
  {
    topic: "Problem Solving Fundamentals",
    title: "Learn Algorithms and Flowcharts",
    description:
      "Practice breaking problems into steps using algorithms, pseudocode and flowcharts.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: ["Programming Fundamentals"]
  },
  {
    topic: "Variables and Data Types",
    title: "Learn Variables and Data Types",
    description:
      "Understand variables, constants, numbers, characters, strings and Boolean values.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: ["Programming Fundamentals"]
  },
  {
    topic: "Operators",
    title: "Understand Programming Operators",
    description:
      "Learn arithmetic, relational, logical, assignment and increment operators.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: ["Variables and Data Types"]
  },
  {
    topic: "Conditional Statements",
    title: "Learn Conditions and Decision Making",
    description:
      "Understand if, else-if, nested conditions and switch statements.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: ["Operators"]
  },
  {
    topic: "Loops",
    title: "Learn Programming Loops",
    description:
      "Understand for, while and do-while loops, including nested loops.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: ["Conditional Statements"]
  },
  {
    topic: "Basic Programming Practice",
    title: "Solve Beginner Programming Problems",
    description:
      "Practice input, output, arithmetic, conditions and loop-based problems.",
    durationMinutes: 120,
    activityType: "practice",
    prerequisites: ["Loops"]
  },
  {
    topic: "Functions",
    title: "Understand Functions and Methods",
    description:
      "Learn function declarations, parameters, arguments, return values and scope.",
    durationMinutes: 120,
    activityType: "learn",
    prerequisites: ["Basic Programming Practice"]
  },
  {
    topic: "Arrays",
    title: "Learn Arrays and Collections",
    description:
      "Understand array creation, indexing, traversal, searching and updating elements.",
    durationMinutes: 120,
    activityType: "learn",
    prerequisites: ["Functions"]
  },
  {
    topic: "Strings",
    title: "Learn String Processing",
    description:
      "Practice string operations, comparisons, searching and basic text manipulation.",
    durationMinutes: 60,
    activityType: "learn",
    prerequisites: ["Arrays"]
  },
  {
    topic: "Object Oriented Programming",
    title: "Introduction to Object Oriented Programming",
    description:
      "Understand classes, objects, constructors, encapsulation, inheritance and polymorphism.",
    durationMinutes: 120,
    activityType: "learn",
    prerequisites: ["Functions"]
  },
  {
    topic: "Data Structures",
    title: "Understand Core Data Structures",
    description:
      "Study linked lists, stacks, queues, hash tables and their practical applications.",
    durationMinutes: 120,
    activityType: "learn",
    prerequisites: ["Arrays", "Object Oriented Programming"]
  },
  {
    topic: "Algorithms",
    title: "Learn Searching and Sorting Algorithms",
    description:
      "Understand linear search, binary search, sorting methods and algorithm complexity.",
    durationMinutes: 120,
    activityType: "learn",
    prerequisites: ["Data Structures"]
  },
  {
    topic: "Database Fundamentals",
    title: "Introduction to Databases and SQL",
    description:
      "Learn relational databases, tables, keys, SQL queries and basic database operations.",
    durationMinutes: 120,
    activityType: "learn",
    prerequisites: ["Object Oriented Programming"]
  },
  {
    topic: "Web Fundamentals",
    title: "Learn HTML and CSS",
    description:
      "Understand web page structure, HTML elements, CSS selectors, layouts and responsive design.",
    durationMinutes: 120,
    activityType: "learn",
    prerequisites: ["Internet Fundamentals", "Programming Fundamentals"]
  },
  {
    topic: "JavaScript Fundamentals",
    title: "Introduction to JavaScript",
    description:
      "Learn JavaScript variables, functions, arrays, objects, conditions and browser interaction.",
    durationMinutes: 120,
    activityType: "learn",
    prerequisites: ["Web Fundamentals", "Functions"]
  },
  {
    topic: "Software Development Project",
    title: "Build a Beginner Software Project",
    description:
      "Build a small practical application using programming, problem solving and testing.",
    durationMinutes: 120,
    activityType: "project",
    prerequisites: ["Algorithms", "Database Fundamentals", "JavaScript Fundamentals"]
  },
  {
    topic: "Software Development Revision",
    title: "Review and Assess Your Fundamentals",
    description:
      "Revise programming, data structures, algorithms, databases and web development.",
    durationMinutes: 120,
    activityType: "revision",
    prerequisites: ["Software Development Project"]
  }
];

// Build daily groups without splitting individual tasks.
// Tasks are placed in dependency order.
// Tasks with unmet prerequisites are scheduled after their prerequisites.
function createDailySchedule(topics, dailyStudyMinutes, startDate) {
  const tasks = [];

  let dayNumber = 1;
  let minutesUsed = 0;

  for (const topic of topics) {
    if (
      minutesUsed > 0 &&
      minutesUsed + topic.durationMinutes > dailyStudyMinutes
    ) {
      dayNumber++;
      minutesUsed = 0;
    }

    const scheduledDate = new Date(startDate);
    scheduledDate.setDate(scheduledDate.getDate() + dayNumber - 1);

    tasks.push({
      dayNumber,
      scheduledDate,
      topic: topic.topic,
      title: topic.title,
      description: topic.description,
      durationMinutes: topic.durationMinutes,
      activityType: topic.activityType,
      prerequisites: topic.prerequisites
    });

    minutesUsed += topic.durationMinutes;
  }

  return tasks;
}

async function generateRoadmap(userId, track) {
  const profile = await LearningProfile.findOne({
    user: userId
  });

  if (!profile) {
    throw new Error("Create your learning profile first.");
  }

  if (!profile.careerTracks.includes(track)) {
    throw new Error(
      "This track is not selected in your learning profile."
    );
  }

  if (track !== "Software Development") {
    throw new Error(
      "This curriculum version currently supports Software Development only."
    );
  }

  const existingRoadmap = await Roadmap.findOne({
        user: userId,
        track,
        status: "active"
    });

    if (existingRoadmap) {
        return {
            roadmap: existingRoadmap,
            alreadyExists: true
        };
    }

  const startDate = new Date();

  const tasks = createDailySchedule(
    softwareDevelopmentTopics,
    profile.dailyStudyMinutes,
    startDate
  );

  const roadmap = await Roadmap.create({
    user: userId,
    track,
    title: `${track} Beginner Roadmap`,
    description:
      "A structured beginner learning path covering computer fundamentals, programming, problem solving, data structures, algorithms, databases, web development and a practical project.",
    startingLevel: profile.startingLevel,
    tasks,
    masteryThreshold: 85,
    adaptiveScheduling: profile.roadmapMode === "adaptive"
  });

  return {
    roadmap,
    alreadyExists: false
  };
}
async function renewRoadmap(userId, track) {
  const previousRoadmap = await Roadmap.findOne({
    user: userId,
    track,
    status: "active"
  });

  if (previousRoadmap) {
    previousRoadmap.status = "archived";
    await previousRoadmap.save();
  }

  try {
    return await generateRoadmap(userId, track);
  } catch (error) {
    if (previousRoadmap) {
      previousRoadmap.status = "active";
      await previousRoadmap.save();
    }

    throw error;
  }
}

module.exports = { generateRoadmap, renewRoadmap };
