import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'node:dns';
import CareerPath from './models/CareerPath.js';
import Enrollment from './models/Enrollment.js';

dotenv.config({ path: '.env' });
dns.setServers(['1.1.1.1', '8.8.8.8']);

const yt = (id) => `https://www.youtube.com/watch?v=${id}`;
const ytPoster = (id) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;

const courses = [
  {
    title: "CS50: Computer Science Fundamentals",
    description: "A SWAYAM/NPTEL-style 4-week foundation in computer science covering binary, C programming, algorithms, data structures, and memory.",
    image: ytPoster("8mAITcNt710"),
    category: "CS",
    phases: [
      {
        title: "Week 1: Scratch, Binary & Computational Thinking",
        description: "How computers represent numbers, text, images, and logic using binary and algorithms.",
        content: "Week 1 introduces binary representation, ASCII/Unicode, algorithms, pseudocode, and algorithmic complexity at a beginner-friendly pace.",
        links: [{ title: "CS50 Lecture 0 & 1 — Computational Thinking", url: yt("8mAITcNt710") }],
        files: [{ title: "Week 1 Study Notes — Binary & Algorithms", url: "https://cs50.harvard.edu/x/2024/notes/0/" }],
        quizzes: [
          { question: "How many distinct values can 8 bits (1 byte) represent?", options: ["128", "256", "512", "64"], correctAnswer: "256" },
          { question: "Which standard maps characters like 'A' to numeric codes?", options: ["ASCII", "HTTP", "TCP", "CSS"], correctAnswer: "ASCII" },
          { question: "What is the time complexity of binary search on a sorted array?", options: ["O(n)", "O(log n)", "O(n^2)", "O(1)"], correctAnswer: "O(log n)" },
          { question: "What is an algorithm?", options: ["A step-by-step problem-solving procedure", "A hardware chip", "A database table", "A network cable"], correctAnswer: "A step-by-step problem-solving procedure" },
          { question: "In base-2 (binary), what decimal number does 1010 represent?", options: ["8", "10", "12", "14"], correctAnswer: "10" }
        ]
      },
      {
        title: "Week 2: Arrays, Functions & Sorting Algorithms",
        description: "Explore memory layout of arrays, linear vs binary search, and classic sorting algorithms.",
        content: "Understand how arrays store contiguous data in memory, how merge sort improves over bubble sort, and how recursion works.",
        links: [{ title: "Algorithms & Sorting Explained", url: yt("8hly31xKli0") }],
        files: [{ title: "Week 2 Notes — Searching & Sorting", url: "https://cs50.harvard.edu/x/2024/notes/3/" }],
        quizzes: [
          { question: "Which sorting algorithm uses divide-and-conquer to achieve O(n log n) worst-case time?", options: ["Bubble Sort", "Selection Sort", "Merge Sort", "Insertion Sort"], correctAnswer: "Merge Sort" },
          { question: "Arrays store elements in what kind of memory?", options: ["Contiguous memory", "Random disk sectors", "Cloud buckets", "Browser cookies"], correctAnswer: "Contiguous memory" },
          { question: "What is a base case in a recursive function?", options: ["The condition that stops recursion", "The first variable declared", "An infinite loop", "A syntax error"], correctAnswer: "The condition that stops recursion" },
          { question: "Which search requires the input array to be sorted?", options: ["Linear Search", "Binary Search", "Hash Lookup", "Depth-First Search"], correctAnswer: "Binary Search" },
          { question: "What is the worst-case time complexity of Linear Search?", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], correctAnswer: "O(n)" }
        ]
      },
      {
        title: "Week 3: Pointers, Memory & Data Structures",
        description: "Master linked lists, stacks, queues, hash tables, and dynamic memory allocation.",
        content: "Learn how pointers reference memory addresses and how linked lists, hash tables, and trees trade off speed and memory.",
        links: [{ title: "Data Structures Easy to Advanced", url: yt("RBSGKlAvoiM") }],
        files: [{ title: "Week 3 Notes — Data Structures", url: "https://cs50.harvard.edu/x/2024/notes/5/" }],
        quizzes: [
          { question: "Which data structure follows Last-In, First-Out (LIFO)?", options: ["Queue", "Stack", "Linked List", "Hash Table"], correctAnswer: "Stack" },
          { question: "Which data structure follows First-In, First-Out (FIFO)?", options: ["Stack", "Queue", "Binary Tree", "Heap"], correctAnswer: "Queue" },
          { question: "What is the average-case lookup time of a well-sized Hash Table?", options: ["O(1)", "O(n)", "O(n^2)", "O(log n)"], correctAnswer: "O(1)" },
          { question: "What does a pointer store?", options: ["A memory address", "A CSS class", "A JSON string", "An HTTP header"], correctAnswer: "A memory address" },
          { question: "In a singly linked list, each node contains data and what else?", options: ["A pointer to the next node", "A SQL query", "A compiled binary", "A port number"], correctAnswer: "A pointer to the next node" }
        ]
      },
      {
        title: "Week 4: Python, SQL & Web Foundations",
        description: "Transition to high-level programming with Python and relational databases using SQL.",
        content: "See how high-level languages abstract memory management and how SQL queries relational tables.",
        links: [{ title: "SQL & Relational Databases Crash Course", url: yt("HXV3zeQKqGY") }],
        files: [{ title: "Week 4 Notes — SQL & Python", url: "https://cs50.harvard.edu/x/2024/notes/7/" }],
        quizzes: [
          { question: "Which SQL clause filters rows based on a condition?", options: ["WHERE", "ORDER BY", "GROUP BY", "INSERT"], correctAnswer: "WHERE" },
          { question: "What uniquely identifies each row in a relational database table?", options: ["Primary Key", "Foreign Index", "String Column", "View"], correctAnswer: "Primary Key" },
          { question: "Which SQL command retrieves data from a table?", options: ["SELECT", "UPDATE", "DELETE", "DROP"], correctAnswer: "SELECT" },
          { question: "What is a Foreign Key used for?", options: ["Linking rows between two tables", "Encrypting passwords", "Styling HTML", "Sorting arrays"], correctAnswer: "Linking rows between two tables" },
          { question: "Which Python data structure stores key-value pairs?", options: ["Dictionary", "Tuple", "Set", "Float"], correctAnswer: "Dictionary" }
        ]
      }
    ]
  },
  {
    title: "AI & Machine Learning Mastery",
    description: "SWAYAM-style weekly track from Python for AI and linear algebra intuition to neural networks and transformers.",
    image: ytPoster("i_LwzRVP7bg"),
    category: "AI",
    phases: [
      {
        title: "Week 1: Machine Learning Foundations & Supervised Learning",
        description: "Understand regression, classification, train/test splits, and overfitting.",
        content: "Learn how supervised models learn from labeled data, how loss functions measure error, and why cross-validation prevents overfitting.",
        links: [{ title: "Machine Learning for Everybody — Full Course", url: yt("i_LwzRVP7bg") }],
        files: [{ title: "Week 1 Guide — ML Fundamentals", url: "https://scikit-learn.org/stable/getting_started.html" }],
        quizzes: [
          { question: "Predicting a continuous house price is an example of what task?", options: ["Regression", "Clustering", "Reinforcement", "Tokenization"], correctAnswer: "Regression" },
          { question: "Why do we split data into training and test sets?", options: ["To evaluate generalization on unseen data", "To delete duplicate columns", "To speed up CSS", "To increase overfitting"], correctAnswer: "To evaluate generalization on unseen data" },
          { question: "What happens when a model memorizes training data but performs poorly on new data?", options: ["Overfitting", "Underfitting", "Normalization", "Regularization"], correctAnswer: "Overfitting" },
          { question: "Which type of learning uses unlabeled data to find patterns?", options: ["Unsupervised Learning", "Supervised Learning", "Linear Regression", "Logistic Regression"], correctAnswer: "Unsupervised Learning" },
          { question: "What metric is commonly used for classification accuracy?", options: ["F1 Score", "Mean Squared Error", "R-Squared", "Euclidean Distance"], correctAnswer: "F1 Score" }
        ]
      },
      {
        title: "Week 2: Decision Trees, Random Forests & Gradient Boosting",
        description: "Build interpretable tree-based models and ensemble predictors.",
        content: "Explore how decision trees split features using Gini impurity or entropy, and how Random Forests combine many trees.",
        links: [{ title: "StatQuest: Decision Trees & Random Forests", url: yt("J4Wdy0Wc_xQ") }],
        files: [{ title: "Week 2 Guide — Ensemble Methods", url: "https://scikit-learn.org/stable/modules/ensemble.html" }],
        quizzes: [
          { question: "What does a Random Forest combine to make predictions?", options: ["Multiple decision trees", "Single linear line", "SQL joins", "HTTP requests"], correctAnswer: "Multiple decision trees" },
          { question: "Which criterion measures node impurity in a classification tree?", options: ["Gini Impurity", "Cosine Similarity", "Learning Rate", "Dropout"], correctAnswer: "Gini Impurity" },
          { question: "Bagging reduces what kind of model error?", options: ["Variance", "Bias only", "Syntax errors", "Disk latency"], correctAnswer: "Variance" },
          { question: "In Gradient Boosting, each new tree is trained to predict what?", options: ["The residual errors of previous trees", "Random labels", "Unlabeled images", "Database schemas"], correctAnswer: "The residual errors of previous trees" },
          { question: "What prevents a single decision tree from growing too deep and overfitting?", options: ["Setting max_depth", "Removing test data", "Increasing epochs", "Using more RAM"], correctAnswer: "Setting max_depth" }
        ]
      },
      {
        title: "Week 3: Neural Networks & Backpropagation",
        description: "Visual intuition for perceptrons, activation functions, and gradient descent.",
        content: "See how multi-layer perceptrons learn non-linear boundaries using ReLU activations, loss functions, and backpropagation.",
        links: [{ title: "3Blue1Brown: But what is a Neural Network?", url: yt("aircAruvnKk") }],
        files: [{ title: "Week 3 Guide — Neural Networks", url: "https://pytorch.org/tutorials/beginner/basics/intro.html" }],
        quizzes: [
          { question: "Why are non-linear activation functions like ReLU essential in neural networks?", options: ["They allow learning non-linear relationships", "They format JSON", "They compress PNGs", "They replace weights"], correctAnswer: "They allow learning non-linear relationships" },
          { question: "Which algorithm computes gradients of the loss with respect to weights?", options: ["Backpropagation", "Binary Search", "Bubble Sort", "DNS Lookup"], correctAnswer: "Backpropagation" },
          { question: "What does the learning rate control in gradient descent?", options: ["The step size of weight updates", "The number of GPUs", "The dataset size", "The batch filename"], correctAnswer: "The step size of weight updates" },
          { question: "What does ReLU(x) output for negative values of x?", options: ["0", "x^2", "-1", "1"], correctAnswer: "0" },
          { question: "Which layer converts logits into class probabilities summing to 1?", options: ["Softmax", "Dropout", "Pooling", "Flatten"], correctAnswer: "Softmax" }
        ]
      },
      {
        title: "Week 4: Transformers & Modern LLMs",
        description: "Understand self-attention, embeddings, and how large language models work.",
        content: "Learn how attention mechanisms weigh token relationships and how modern LLMs are prompted and evaluated.",
        links: [{ title: "3Blue1Brown: Attention in Transformers", url: yt("wjZofJX0v4M") }],
        files: [{ title: "Week 4 Guide — Transformers & Attention", url: "https://huggingface.co/learn/nlp-course/chapter1/1" }],
        quizzes: [
          { question: "What mechanism allows Transformers to weigh relationships between all tokens in a sequence?", options: ["Self-Attention", "Max Pooling", "K-Means", "Random Forest"], correctAnswer: "Self-Attention" },
          { question: "What is a token embedding?", options: ["A dense vector representing a token's meaning", "An API key", "A SQL table", "A CSS variable"], correctAnswer: "A dense vector representing a token's meaning" },
          { question: "Why do Transformers use positional encodings?", options: ["To preserve word order information", "To reduce image size", "To encrypt weights", "To sort numbers"], correctAnswer: "To preserve word order information" },
          { question: "Which three projections are computed in scaled dot-product attention?", options: ["Query, Key, Value", "Input, Hidden, Output", "Red, Green, Blue", "Get, Post, Put"], correctAnswer: "Query, Key, Value" },
          { question: "What does lowering LLM temperature generally do?", options: ["Makes outputs more deterministic", "Increases randomness", "Doubles token limits", "Deletes context"], correctAnswer: "Makes outputs more deterministic" }
        ]
      }
    ]
  },
  {
    title: "Full Stack Web Development (MERN)",
    description: "4-week practical roadmap covering semantic HTML/CSS, modern JavaScript, React components, and Node/Express + MongoDB APIs.",
    image: ytPoster("bMknfKXIFA8"),
    category: "Development",
    phases: [
      {
        title: "Week 1: Modern HTML5, CSS & Responsive Layouts",
        description: "Build accessible, responsive interfaces with Flexbox and CSS Grid.",
        content: "Master semantic landmarks, box model, Flexbox alignment, CSS Grid layouts, and mobile-first breakpoints.",
        links: [{ title: "Learn HTML5 and CSS3 From Scratch — Full Course", url: yt("mU6anWqZJcc") }],
        files: [{ title: "Week 1 Reference — MDN CSS Grid & Flexbox", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout" }],
        quizzes: [
          { question: "Which CSS property turns an element into a flex container?", options: ["display: flex", "position: flex", "float: flex", "align: flex"], correctAnswer: "display: flex" },
          { question: "Which HTML element represents the primary navigation links?", options: ["<nav>", "<section>", "<aside>", "<span>"], correctAnswer: "<nav>" },
          { question: "In CSS Grid, which unit represents a fraction of available space?", options: ["fr", "em", "vh", "px"], correctAnswer: "fr" },
          { question: "What attribute provides alternative text for screen readers on images?", options: ["alt", "title", "href", "src"], correctAnswer: "alt" },
          { question: "Which CSS property controls spacing inside an element's border?", options: ["padding", "margin", "gap", "outline"], correctAnswer: "padding" }
        ]
      },
      {
        title: "Week 2: JavaScript ES6+, Async & DOM",
        description: "Master closures, array methods, promises, async/await, and fetch APIs.",
        content: "Write clean asynchronous JavaScript using Promises and async/await while manipulating arrays with map, filter, and reduce.",
        links: [{ title: "JavaScript Programming — Full Course", url: yt("jS4aFq5-91M") }],
        files: [{ title: "Week 2 Reference — JavaScript Async Guide", url: "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous" }],
        quizzes: [
          { question: "Which array method returns a new array of items matching a condition?", options: ["filter()", "forEach()", "push()", "join()"], correctAnswer: "filter()" },
          { question: "What keyword pauses execution inside an async function until a Promise settles?", options: ["await", "yield", "defer", "stop"], correctAnswer: "await" },
          { question: "Which operator checks both value and type equality?", options: ["===", "==", "=", "!="], correctAnswer: "===" },
          { question: "What does JSON.parse() do?", options: ["Converts a JSON string into a JavaScript object", "Sends an HTTP request", "Creates a DOM node", "Compiles TypeScript"], correctAnswer: "Converts a JSON string into a JavaScript object" },
          { question: "Which keyword declares a block-scoped variable that cannot be reassigned?", options: ["const", "var", "let", "global"], correctAnswer: "const" }
        ]
      },
      {
        title: "Week 3: React 19 Components, State & Routing",
        description: "Build interactive single-page applications with hooks and React Router.",
        content: "Learn component composition, useState, useEffect, controlled forms, and client-side routing.",
        links: [{ title: "React Course — Beginner's Tutorial", url: yt("bMknfKXIFA8") }],
        files: [{ title: "Week 3 Reference — React Official Docs", url: "https://react.dev/learn" }],
        quizzes: [
          { question: "Which React hook manages local component state?", options: ["useState", "useMemo", "useRef", "useId"], correctAnswer: "useState" },
          { question: "Why should list items in React have a unique key prop?", options: ["To help React identify changed or reordered items", "To style the item", "To encrypt props", "To trigger API calls"], correctAnswer: "To help React identify changed or reordered items" },
          { question: "Which hook runs side effects like fetching data after render?", options: ["useEffect", "useCallback", "useState", "useContext"], correctAnswer: "useEffect" },
          { question: "How is data passed from a parent component to a child component?", options: ["Props", "SQL", "Cookies", "LocalStorage"], correctAnswer: "Props" },
          { question: "What does JSX compile into?", options: ["JavaScript function calls creating React elements", "Raw SQL queries", "Binary machine code", "PHP templates"], correctAnswer: "JavaScript function calls creating React elements" }
        ]
      },
      {
        title: "Week 4: Node.js, Express REST APIs & MongoDB",
        description: "Design secure REST endpoints, JWT authentication, and Mongoose schemas.",
        content: "Connect Express routes to MongoDB with Mongoose models, hash passwords with bcrypt, and protect routes with JWT.",
        links: [{ title: "Node.js & Express.js Full Course", url: yt("Oe421EPjeBE") }],
        files: [{ title: "Week 4 Reference — Express Routing Guide", url: "https://expressjs.com/en/guide/routing.html" }],
        quizzes: [
          { question: "Which HTTP method is typically used to create a new resource?", options: ["POST", "GET", "DELETE", "HEAD"], correctAnswer: "POST" },
          { question: "What HTTP status code indicates a resource was not found?", options: ["404", "200", "201", "500"], correctAnswer: "404" },
          { question: "What is middleware in Express.js?", options: ["Functions with access to req, res, and next", "A CSS preprocessor", "A database index", "A browser extension"], correctAnswer: "Functions with access to req, res, and next" },
          { question: "Why are passwords hashed before saving to MongoDB?", options: ["To protect user credentials if the database is exposed", "To make emails shorter", "To speed up CSS", "To bypass HTTPS"], correctAnswer: "To protect user credentials if the database is exposed" },
          { question: "Which library defines structured schemas for MongoDB in Node.js?", options: ["Mongoose", "Axios", "Tailwind", "Vite"], correctAnswer: "Mongoose" }
        ]
      }
    ]
  },
  {
    title: "Cybersecurity & Ethical Hacking Basics",
    description: "SWAYAM-style security curriculum covering networking fundamentals, Linux security, web vulnerabilities (OWASP), and defense.",
    image: ytPoster("3Kq1MIfTWCE"),
    category: "Security",
    phases: [
      {
        title: "Week 1: Networking, TCP/IP & Security Principles",
        description: "Learn the CIA triad, OSI/TCP-IP layers, DNS, ports, and packet flow.",
        content: "Understand confidentiality, integrity, and availability alongside how TCP, UDP, DNS, and HTTPS operate.",
        links: [{ title: "Cyber Security Full Course — Basics to Defense", url: yt("U_P23SqJaDc") }],
        files: [{ title: "Week 1 Guide — Networking & CIA Triad", url: "https://www.nist.gov/cyberframework" }],
        quizzes: [
          { question: "What does CIA stand for in information security?", options: ["Confidentiality, Integrity, Availability", "Control, Internet, Access", "Code, Input, Auth", "Cloud, Identity, API"], correctAnswer: "Confidentiality, Integrity, Availability" },
          { question: "Which port does HTTPS use by default?", options: ["443", "80", "22", "25"], correctAnswer: "443" },
          { question: "Which protocol translates domain names to IP addresses?", options: ["DNS", "FTP", "SMTP", "ARP"], correctAnswer: "DNS" },
          { question: "What does TLS/SSL provide for web traffic?", options: ["Encryption and server authentication", "Faster CPU clock", "SQL indexing", "Image compression"], correctAnswer: "Encryption and server authentication" },
          { question: "Which port is standard for SSH remote access?", options: ["22", "80", "3306", "53"], correctAnswer: "22" }
        ]
      },
      {
        title: "Week 2: Linux Essentials & Access Control",
        description: "Navigate Linux permissions, processes, firewalls, and shell hardening.",
        content: "Master chmod, chown, sudo, SSH key authentication, and process inspection for system hardening.",
        links: [{ title: "Linux for Ethical Hackers", url: yt("lZAoFs75_cs") }],
        files: [{ title: "Week 2 Guide — Linux Security Basics", url: "https://linuxjourney.com/" }],
        quizzes: [
          { question: "Which Linux command changes file permissions?", options: ["chmod", "mkdir", "grep", "curl"], correctAnswer: "chmod" },
          { question: "What does the principle of least privilege mean?", options: ["Granting only the minimum access required", "Giving all users root access", "Disabling passwords", "Opening all firewall ports"], correctAnswer: "Granting only the minimum access required" },
          { question: "Which permission number gives read, write, and execute to the owner only (rwx------)?", options: ["700", "777", "644", "400"], correctAnswer: "700" },
          { question: "Which command prints the current working directory in Linux?", options: ["pwd", "ls", "cd", "cat"], correctAnswer: "pwd" },
          { question: "Why is SSH key-based login preferred over password login?", options: ["It resists brute-force password guessing", "It disables encryption", "It uses port 80", "It removes usernames"], correctAnswer: "It resists brute-force password guessing" }
        ]
      },
      {
        title: "Week 3: OWASP Top 10 Web Vulnerabilities",
        description: "Understand SQL Injection, XSS, CSRF, and broken access control.",
        content: "Learn how common web vulnerabilities occur and how parameterized queries, output encoding, and RBAC prevent them.",
        links: [{ title: "Ethical Hacking & Web Security", url: yt("3Kq1MIfTWCE") }],
        files: [{ title: "Week 3 Guide — OWASP Top 10", url: "https://owasp.org/www-project-top-ten/" }],
        quizzes: [
          { question: "What is the primary defense against SQL Injection?", options: ["Parameterized queries / prepared statements", "Using inline CSS", "Hiding the login button", "Disabling HTTPS"], correctAnswer: "Parameterized queries / prepared statements" },
          { question: "What does XSS (Cross-Site Scripting) allow an attacker to do?", options: ["Execute malicious scripts in a victim's browser", "Overheat the CPU", "Format the hard drive", "Change DNS root servers"], correctAnswer: "Execute malicious scripts in a victim's browser" },
          { question: "Which vulnerability occurs when a user accesses another user's data by changing an ID in the URL?", options: ["Broken Access Control (IDOR)", "Buffer Overflow", "ARP Spoofing", "DNS Poisoning"], correctAnswer: "Broken Access Control (IDOR)" },
          { question: "What protects against Cross-Site Request Forgery (CSRF)?", options: ["Anti-CSRF tokens and SameSite cookies", "Plaintext passwords", "Open CORS *", "FTP"], correctAnswer: "Anti-CSRF tokens and SameSite cookies" },
          { question: "Which HTTP header helps mitigate clickjacking?", options: ["X-Frame-Options", "Content-Length", "User-Agent", "Accept-Language"], correctAnswer: "X-Frame-Options" }
        ]
      },
      {
        title: "Week 4: Cryptography, Hashing & Incident Response",
        description: "Compare symmetric/asymmetric encryption, hashing, and SOC monitoring.",
        content: "Learn AES vs RSA, salted password hashing, digital signatures, and basic incident response triage.",
        links: [{ title: "Cryptography & Hashing Explained", url: yt("NuyzuNBFWxQ") }],
        files: [{ title: "Week 4 Guide — Applied Cryptography", url: "https://csrc.nist.gov/" }],
        quizzes: [
          { question: "What is a key property of a cryptographic hash function like SHA-256?", options: ["One-way and deterministic", "Easily reversible", "Requires a public key to read", "Changes output randomly each run"], correctAnswer: "One-way and deterministic" },
          { question: "Why do we add a unique salt before hashing a password?", options: ["To defeat precomputed rainbow table attacks", "To make passwords shorter", "To store passwords in plaintext", "To speed up network routing"], correctAnswer: "To defeat precomputed rainbow table attacks" },
          { question: "In asymmetric encryption, which key is used to encrypt a message for a recipient?", options: ["The recipient's public key", "The sender's password", "A shared AES key", "An IP address"], correctAnswer: "The recipient's public key" },
          { question: "Which algorithm is an example of symmetric encryption?", options: ["AES", "RSA", "SHA-256", "MD5"], correctAnswer: "AES" },
          { question: "What is the first step in incident response?", options: ["Preparation and identification", "Deleting all logs", "Shutting down the internet", "Formatting backups"], correctAnswer: "Preparation and identification" }
        ]
      }
    ]
  },
  {
    title: "Cloud Computing & DevOps (MS / AWS)",
    description: "Structured 4-week introduction to cloud architecture, Linux containers with Docker, CI/CD pipelines, and Microsoft Azure / AWS.",
    image: ytPoster("3c-iBn73dDE"),
    category: "Cloud",
    phases: [
      {
        title: "Week 1: Cloud Architecture & Virtualization",
        description: "Compare IaaS, PaaS, SaaS, regions, availability zones, and IAM.",
        content: "Understand how cloud providers virtualize compute, storage, and networking across AWS and Microsoft Azure.",
        links: [{ title: "Cloud Computing Full Course", url: yt("M988_fsOSWo") }],
        files: [{ title: "Week 1 Guide — Cloud Concepts", url: "https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/" }],
        quizzes: [
          { question: "Which cloud model provides virtual machines, storage, and networks on demand?", options: ["IaaS", "SaaS", "HTML", "DNS"], correctAnswer: "IaaS" },
          { question: "What does IAM stand for in cloud platforms?", options: ["Identity and Access Management", "Internet Application Memory", "Internal API Module", "Image Asset Manager"], correctAnswer: "Identity and Access Management" },
          { question: "Why do cloud providers offer multiple Availability Zones in a region?", options: ["For high availability and fault tolerance", "To increase billing", "To slow down latency", "To replace DNS"], correctAnswer: "For high availability and fault tolerance" },
          { question: "Which service model lets developers deploy code without managing underlying OS patches?", options: ["PaaS", "Bare Metal", "BIOS", "RAID"], correctAnswer: "PaaS" },
          { question: "What is horizontal scaling?", options: ["Adding more server instances to handle load", "Increasing RAM on one machine", "Compressing images", "Deleting old logs"], correctAnswer: "Adding more server instances to handle load" }
        ]
      },
      {
        title: "Week 2: Docker Containers & Images",
        description: "Package applications consistently with Dockerfiles, containers, and volumes.",
        content: "Learn how containers isolate processes using Linux namespaces and cgroups without full VM overhead.",
        links: [{ title: "Docker Tutorial for Beginners", url: yt("3c-iBn73dDE") }],
        files: [{ title: "Week 2 Guide — Docker Overview", url: "https://docs.docker.com/get-started/" }],
        quizzes: [
          { question: "What file defines instructions to build a Docker image?", options: ["Dockerfile", "package.json", "index.html", "tsconfig.json"], correctAnswer: "Dockerfile" },
          { question: "What is a running instance of a Docker image called?", options: ["Container", "Cluster", "Bucket", "Subnet"], correctAnswer: "Container" },
          { question: "How do containers differ from Virtual Machines?", options: ["Containers share the host OS kernel", "Containers require a separate hypervisor per app", "Containers cannot run Linux", "Containers have no isolation"], correctAnswer: "Containers share the host OS kernel" },
          { question: "Which command lists currently running Docker containers?", options: ["docker ps", "docker init", "docker rm", "docker build"], correctAnswer: "docker ps" },
          { question: "What is used to persist data beyond a container's lifecycle?", options: ["Docker Volumes", "CSS Cache", "RAM Disk", "Environment Variables"], correctAnswer: "Docker Volumes" }
        ]
      },
      {
        title: "Week 3: CI/CD Pipelines & GitHub Actions",
        description: "Automate testing, linting, and deployments on every commit.",
        content: "Build automated continuous integration and delivery workflows that catch bugs before production.",
        links: [{ title: "GitHub Actions CI/CD Tutorial", url: yt("R8_veQiYBjI") }],
        files: [{ title: "Week 3 Guide — GitHub Actions", url: "https://docs.github.com/en/actions" }],
        quizzes: [
          { question: "What does CI stand for in DevOps?", options: ["Continuous Integration", "Cloud Infrastructure", "Code Injection", "Container Index"], correctAnswer: "Continuous Integration" },
          { question: "In GitHub Actions, where are workflow YAML files stored?", options: [".github/workflows/", "src/actions/", "public/ci/", "node_modules/"], correctAnswer: ".github/workflows/" },
          { question: "What triggers a typical CI pipeline?", options: ["A git push or pull request", "A CSS hover", "A browser refresh", "A local console.log"], correctAnswer: "A git push or pull request" },
          { question: "Why run automated tests in CI before merging?", options: ["To catch regressions early", "To slow down developers", "To delete branches", "To skip code review"], correctAnswer: "To catch regressions early" },
          { question: "What is Continuous Deployment?", options: ["Automatically releasing passing builds to production", "Manually copying files via USB", "Writing documentation", "Restarting laptops"], correctAnswer: "Automatically releasing passing builds to production" }
        ]
      },
      {
        title: "Week 4: Kubernetes & Production Monitoring",
        description: "Orchestrate containers with pods, services, and observability.",
        content: "Understand how Kubernetes schedules pods, balances traffic, and monitors service health.",
        links: [{ title: "Kubernetes Tutorial for Beginners", url: yt("X48VuDVv0do") }],
        files: [{ title: "Week 4 Guide — Kubernetes Basics", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/" }],
        quizzes: [
          { question: "What is the smallest deployable unit in Kubernetes?", options: ["Pod", "Region", "Bucket", "Thread"], correctAnswer: "Pod" },
          { question: "What Kubernetes object exposes a set of Pods as a network service?", options: ["Service", "ConfigMap", "Secret", "Volume"], correctAnswer: "Service" },
          { question: "What does a Deployment controller manage?", options: ["Desired replica count and rolling updates", "Email servers", "CSS themes", "SQL schemas"], correctAnswer: "Desired replica count and rolling updates" },
          { question: "Which CLI tool interacts with a Kubernetes cluster?", options: ["kubectl", "npm", "pip", "gcc"], correctAnswer: "kubectl" },
          { question: "What are the three pillars of observability?", options: ["Logs, Metrics, Traces", "HTML, CSS, JS", "GET, POST, PUT", "CPU, GPU, RAM"], correctAnswer: "Logs, Metrics, Traces" }
        ]
      }
    ]
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    for (const course of courses) {
      const titleKey = course.title.trim().toLocaleLowerCase('en-US');
      await CareerPath.findOneAndUpdate(
        { titleKey },
        { $set: { ...course, titleKey } },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
      console.log(`Seeded/Updated: ${course.title}`);
    }

    if (process.argv.includes('--clean')) {
      const keepKeys = courses.map(c => c.title.trim().toLocaleLowerCase('en-US'));
      const oldPaths = await CareerPath.find({ titleKey: { $nin: keepKeys } }).select('_id title').lean();
      if (oldPaths.length > 0) {
        const oldIds = oldPaths.map(p => p._id);
        const delEnrollments = await Enrollment.deleteMany({ careerPath: { $in: oldIds } });
        const delPaths = await CareerPath.deleteMany({ _id: { $in: oldIds } });
        console.log(`Removed ${delPaths.deletedCount} older course(s) and ${delEnrollments.deletedCount} orphaned enrollment(s).`);
      } else {
        console.log('No older courses found to remove.');
      }
    }

    console.log('All SWAYAM-style courses seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seed();
