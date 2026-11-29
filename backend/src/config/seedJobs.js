const Job = require('../models/Job');
const User = require('../models/User');

const sampleJobs = [
  {
    title: 'Python Backend Developer',
    company: 'Nexus Dynamics',
    category: 'Python Backend',
    experienceLevel: 'Mid-level',
    employmentType: 'Full-time',
    jobType: 'full-time',
    location: 'Austin, TX (Remote)',
    salaryRange: '$110,000 - $135,000 / yr',
    minimumExperienceYears: 3,
    description: 'We are seeking an experienced Python Backend Developer to engineer high-throughput microservices, design event-driven workflows, and optimize asynchronous data pipelines for our enterprise analytics platform.',
    responsibilities: 'Design and deploy robust RESTful and asynchronous APIs using FastAPI and Python. Optimize database queries in PostgreSQL and manage caching with Redis. Collaborate with DevOps engineers on container orchestration in Docker and Kubernetes.',
    requiredSkills: [
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'required', evidence: 'Core language for microservice backend development' },
      { skillName: 'FastAPI', normalizedName: 'FastAPI', category: 'Backend', importance: 'required', evidence: 'High-performance async REST APIs' },
      { skillName: 'PostgreSQL', normalizedName: 'PostgreSQL', category: 'Database', importance: 'required', evidence: 'Relational data modeling, schema design, and query optimization' },
      { skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', importance: 'required', evidence: 'Containerization of backend microservices' },
    ],
    preferredSkills: [
      { skillName: 'Redis', normalizedName: 'Redis', category: 'Database', importance: 'preferred', evidence: 'Distributed caching and session management' },
      { skillName: 'Kubernetes', normalizedName: 'Kubernetes', category: 'DevOps', importance: 'preferred', evidence: 'Cloud-native service deployment and scaling' },
      { skillName: 'AWS', normalizedName: 'AWS', category: 'Cloud', importance: 'preferred', evidence: 'AWS ECS, S3, and RDS infrastructure management' },
    ],
    status: 'open',
    daysAgo: 2,
  },
  {
    title: 'Full Stack Developer',
    company: 'PulsePay Technologies',
    category: 'Full Stack',
    experienceLevel: 'Mid-level',
    employmentType: 'Full-time',
    jobType: 'full-time',
    location: 'New York, NY (Hybrid)',
    salaryRange: '$120,000 - $145,000 / yr',
    minimumExperienceYears: 3,
    description: 'Join PulsePay to build mission-critical financial dashboards, merchant checkout experiences, and payment routing microservices using modern React and Node.js.',
    responsibilities: 'Build responsive, accessible user interfaces with React, TypeScript, and Tailwind CSS. Implement secure backend endpoints and webhook consumers with Node.js and Express. Ensure SOC2 compliance and transactional data integrity in MongoDB and PostgreSQL.',
    requiredSkills: [
      { skillName: 'React', normalizedName: 'React', category: 'Frontend', importance: 'required', evidence: 'Component lifecycle, hooks, and complex state management' },
      { skillName: 'Node.js', normalizedName: 'Node.js', category: 'Backend', importance: 'required', evidence: 'Server-side API architecture and middleware pipelines' },
      { skillName: 'TypeScript', normalizedName: 'TypeScript', category: 'Frontend', importance: 'required', evidence: 'End-to-end type safety across client and server' },
      { skillName: 'MongoDB', normalizedName: 'MongoDB', category: 'Database', importance: 'required', evidence: 'NoSQL document storage for transaction logs' },
    ],
    preferredSkills: [
      { skillName: 'Next.js', normalizedName: 'Next.js', category: 'Frontend', importance: 'preferred', evidence: 'Server-side rendering and static web optimization' },
      { skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', importance: 'preferred', evidence: 'Standardized local dev environments' },
      { skillName: 'Git', normalizedName: 'Git', category: 'Tools', importance: 'preferred', evidence: 'Git flow and feature branch workflows' },
    ],
    status: 'open',
    daysAgo: 4,
  },
  {
    title: 'AI/ML Engineer',
    company: 'CognitiveOps',
    category: 'AI/ML Engineering',
    experienceLevel: 'Senior',
    employmentType: 'Full-time',
    jobType: 'full-time',
    location: 'San Francisco, CA (Hybrid)',
    salaryRange: '$150,000 - $185,000 / yr',
    minimumExperienceYears: 4,
    description: 'We are looking for a Senior AI/ML Engineer to train, fine-tune, and deploy predictive models and deep learning pipelines into high-concurrency production inference clusters.',
    responsibilities: 'Develop, benchmark, and deploy machine learning pipelines using PyTorch and Scikit-learn. Implement vector embeddings and approximate nearest neighbor (ANN) retrieval for recommendation engines. Monitor model drift and inference latency.',
    requiredSkills: [
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'required', evidence: 'Scientific computing and machine learning algorithms' },
      { skillName: 'PyTorch', normalizedName: 'PyTorch', category: 'Machine Learning', importance: 'required', evidence: 'Deep learning neural network architecture and training' },
      { skillName: 'Machine Learning', normalizedName: 'Machine Learning', category: 'Machine Learning', importance: 'required', evidence: 'Supervised and unsupervised statistical modeling' },
      { skillName: 'Pandas', normalizedName: 'Pandas', category: 'Data Analysis', importance: 'required', evidence: 'Feature engineering, data cleaning, and dataset transformation' },
    ],
    preferredSkills: [
      { skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', importance: 'preferred', evidence: 'Containerized model serving via FastAPI and Triton' },
      { skillName: 'Kubernetes', normalizedName: 'Kubernetes', category: 'DevOps', importance: 'preferred', evidence: 'Cluster scheduling with GPU resource quotas' },
      { skillName: 'AWS', normalizedName: 'AWS', category: 'Cloud', importance: 'preferred', evidence: 'SageMaker and cloud model registry' },
    ],
    status: 'open',
    daysAgo: 1,
  },
  {
    title: 'Machine Learning Engineer',
    company: 'Aetheria Health',
    category: 'Machine Learning',
    experienceLevel: 'Mid-level',
    employmentType: 'Remote',
    jobType: 'full-time',
    location: 'Remote',
    salaryRange: '$125,000 - $155,000 / yr',
    minimumExperienceYears: 2,
    description: 'Aetheria Health applies ML to clinical decision support and patient outcome forecasting. We need an ML Engineer to build reliable classification and NLP models.',
    responsibilities: 'Build NLP and tabular feature extraction pipelines on clinical health records. Train and evaluate scikit-learn and PyTorch models with rigorous cross-validation. Collaborate with data engineering to streamline feature stores and automated retraining.',
    requiredSkills: [
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'required', evidence: 'Core language for data modeling and statistical testing' },
      { skillName: 'Machine Learning', normalizedName: 'Machine Learning', category: 'Machine Learning', importance: 'required', evidence: 'Regression, tree-based models, and precision-recall tuning' },
      { skillName: 'Pandas', normalizedName: 'Pandas', category: 'Data Analysis', importance: 'required', evidence: 'Data manipulation and exploratory data analysis' },
      { skillName: 'SQL', normalizedName: 'SQL', category: 'Database', importance: 'required', evidence: 'Relational data extraction from data warehouses' },
    ],
    preferredSkills: [
      { skillName: 'PyTorch', normalizedName: 'PyTorch', category: 'Machine Learning', importance: 'preferred', evidence: 'Deep representation learning' },
      { skillName: 'FastAPI', normalizedName: 'FastAPI', category: 'Backend', importance: 'preferred', evidence: 'Microservice API endpoints for model inference' },
      { skillName: 'Git', normalizedName: 'Git', category: 'Tools', importance: 'preferred', evidence: 'Collaborative code review and reproducible experiments' },
    ],
    status: 'open',
    daysAgo: 5,
  },
  {
    title: 'Data Scientist',
    company: 'Orbit Data Systems',
    category: 'Data Science',
    experienceLevel: 'Mid-level',
    employmentType: 'Full-time',
    jobType: 'full-time',
    location: 'Chicago, IL (Hybrid)',
    salaryRange: '$115,000 - $140,000 / yr',
    minimumExperienceYears: 3,
    description: 'Orbit Data Systems is seeking a Data Scientist to formulate predictive models, conduct causal inference, and deliver business insights that drive enterprise strategic decisions.',
    responsibilities: 'Perform in-depth hypothesis testing, multivariate analysis, and customer lifetime value projections. Develop reproducible analytics pipelines in Python and SQL. Communicate quantitative results through executive dashboards and data visualizations.',
    requiredSkills: [
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'required', evidence: 'Statistical modeling, NumPy, SciPy, and Pandas' },
      { skillName: 'SQL', normalizedName: 'SQL', category: 'Database', importance: 'required', evidence: 'Complex aggregations, window functions, and query tuning' },
      { skillName: 'Pandas', normalizedName: 'Pandas', category: 'Data Analysis', importance: 'required', evidence: 'Data preparation, wrangling, and statistical profiling' },
      { skillName: 'Machine Learning', normalizedName: 'Machine Learning', category: 'Machine Learning', importance: 'required', evidence: 'Predictive modeling and clustering techniques' },
    ],
    preferredSkills: [
      { skillName: 'PostgreSQL', normalizedName: 'PostgreSQL', category: 'Database', importance: 'preferred', evidence: 'Relational database schema navigation' },
      { skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', importance: 'preferred', evidence: 'Reproducible data science environments' },
      { skillName: 'AWS', normalizedName: 'AWS', category: 'Cloud', importance: 'preferred', evidence: 'Cloud data warehousing with Redshift and S3' },
    ],
    status: 'open',
    daysAgo: 6,
  },
  {
    title: 'React.js Developer',
    company: 'StreamVibe Media',
    category: 'Frontend Development',
    experienceLevel: 'Mid-level',
    employmentType: 'Remote',
    jobType: 'full-time',
    location: 'Remote',
    salaryRange: '$105,000 - $130,000 / yr',
    minimumExperienceYears: 2,
    description: 'StreamVibe Media produces interactive streaming and content experiences. We need a talented React.js Developer to build pixel-perfect, responsive video playback and discovery interfaces.',
    responsibilities: 'Develop modular, reusable React UI components with Tailwind CSS. Maintain seamless state management across player controls and personalized recommendations. Ensure 60fps rendering performance, Core Web Vitals compliance, and cross-browser responsiveness.',
    requiredSkills: [
      { skillName: 'React', normalizedName: 'React', category: 'Frontend', importance: 'required', evidence: 'React 18, functional components, hooks, and context API' },
      { skillName: 'JavaScript', normalizedName: 'JavaScript', category: 'Programming Language', importance: 'required', evidence: 'ES6+ standards, async/await, DOM optimization' },
      { skillName: 'TypeScript', normalizedName: 'TypeScript', category: 'Frontend', importance: 'required', evidence: 'Strict prop types and component interfaces' },
    ],
    preferredSkills: [
      { skillName: 'Next.js', normalizedName: 'Next.js', category: 'Frontend', importance: 'preferred', evidence: 'Hybrid rendering and image optimization' },
      { skillName: 'Git', normalizedName: 'Git', category: 'Tools', importance: 'preferred', evidence: 'Branching, PR reviews, and GitHub actions' },
      { skillName: 'Node.js', normalizedName: 'Node.js', category: 'Backend', importance: 'preferred', evidence: 'BFF (Backend for Frontend) orchestration' },
    ],
    status: 'open',
    daysAgo: 3,
  },
  {
    title: 'Node.js Backend Developer',
    company: 'FinTrack Digital',
    category: 'Node.js Backend',
    experienceLevel: 'Mid-level',
    employmentType: 'Full-time',
    jobType: 'full-time',
    location: 'Seattle, WA (Hybrid)',
    salaryRange: '$115,000 - $140,000 / yr',
    minimumExperienceYears: 3,
    description: 'FinTrack Digital builds scalable banking APIs and real-time ledger sync services. We are looking for a Node.js Backend Developer to maintain secure and resilient microservices.',
    responsibilities: 'Architect and scale RESTful APIs in Node.js and Express. Design transactional schema models in MongoDB and PostgreSQL. Implement robust authentication using JWT, OAuth2, and role-based permissions.',
    requiredSkills: [
      { skillName: 'Node.js', normalizedName: 'Node.js', category: 'Backend', importance: 'required', evidence: 'Event loop understanding, streams, and asynchronous worker queues' },
      { skillName: 'Express.js', normalizedName: 'Express.js', category: 'Backend', importance: 'required', evidence: 'Middleware architecture, validation, and error handling' },
      { skillName: 'MongoDB', normalizedName: 'MongoDB', category: 'Database', importance: 'required', evidence: 'Mongoose schemas, aggregation pipelines, and indexing' },
      { skillName: 'TypeScript', normalizedName: 'TypeScript', category: 'Frontend', importance: 'required', evidence: 'Type-safe enterprise API contracts' },
    ],
    preferredSkills: [
      { skillName: 'PostgreSQL', normalizedName: 'PostgreSQL', category: 'Database', importance: 'preferred', evidence: 'Relational ACID transactions' },
      { skillName: 'Redis', normalizedName: 'Redis', category: 'Database', importance: 'preferred', evidence: 'In-memory caching and distributed locks' },
      { skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', importance: 'preferred', evidence: 'Container packaging for Kubernetes pods' },
    ],
    status: 'open',
    daysAgo: 7,
  },
  {
    title: 'DevOps Engineer',
    company: 'Veritas CyberSec',
    category: 'DevOps & Cloud',
    experienceLevel: 'Senior',
    employmentType: 'Full-time',
    jobType: 'full-time',
    location: 'Denver, CO (Remote)',
    salaryRange: '$135,000 - $165,000 / yr',
    minimumExperienceYears: 4,
    description: 'Veritas CyberSec provides automated compliance and vulnerability scanning. We need a DevOps Engineer to manage multi-region Kubernetes clusters and CI/CD pipelines.',
    responsibilities: 'Automate zero-downtime blue-green deployments with Kubernetes and Docker. Write Infrastructure-as-Code with Terraform and cloud automation on AWS. Enforce security baselines, secret encryption, and centralized observability.',
    requiredSkills: [
      { skillName: 'Kubernetes', normalizedName: 'Kubernetes', category: 'DevOps', importance: 'required', evidence: 'Ingress, stateful sets, Helm charts, and cluster networking' },
      { skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', importance: 'required', evidence: 'Multi-stage Dockerfiles and container image security' },
      { skillName: 'AWS', normalizedName: 'AWS', category: 'Cloud', importance: 'required', evidence: 'EKS, VPC, IAM policies, and cloud infrastructure' },
      { skillName: 'Git', normalizedName: 'Git', category: 'Tools', importance: 'required', evidence: 'GitOps and automated CI/CD pipeline triggers' },
    ],
    preferredSkills: [
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'preferred', evidence: 'Infrastructure automation and CLI scripting' },
      { skillName: 'PostgreSQL', normalizedName: 'PostgreSQL', category: 'Database', importance: 'preferred', evidence: 'High-availability database replication and backups' },
      { skillName: 'Redis', normalizedName: 'Redis', category: 'Database', importance: 'preferred', evidence: 'Cluster caching monitoring and failover' },
    ],
    status: 'open',
    daysAgo: 2,
  },
  {
    title: 'Cloud Engineer',
    company: 'OmniCloud Solutions',
    category: 'Cloud Engineering',
    experienceLevel: 'Mid-level',
    employmentType: 'Hybrid',
    jobType: 'full-time',
    location: 'Atlanta, GA (Hybrid)',
    salaryRange: '$110,000 - $135,000 / yr',
    minimumExperienceYears: 3,
    description: 'OmniCloud Solutions empowers organizations to modernize legacy infrastructure into cloud-native architectures. We need a Cloud Engineer proficient with AWS, Docker, and Linux.',
    responsibilities: 'Deploy and maintain containerized workloads on AWS ECS and EKS. Build and automate secure CI/CD build pipelines using GitHub Actions. Implement cloud monitoring, alerting, and cost-optimization governance.',
    requiredSkills: [
      { skillName: 'AWS', normalizedName: 'AWS', category: 'Cloud', importance: 'required', evidence: 'Core cloud services (EC2, S3, IAM, CloudWatch, Lambda)' },
      { skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', importance: 'required', evidence: 'Container packaging, tagging, and registry management' },
      { skillName: 'Git', normalizedName: 'Git', category: 'Tools', importance: 'required', evidence: 'Version control and infrastructure configuration tracking' },
    ],
    preferredSkills: [
      { skillName: 'Kubernetes', normalizedName: 'Kubernetes', category: 'DevOps', importance: 'preferred', evidence: 'Container orchestration and service discovery' },
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'preferred', evidence: 'Boto3 SDK and cloud automation scripts' },
      { skillName: 'PostgreSQL', normalizedName: 'PostgreSQL', category: 'Database', importance: 'preferred', evidence: 'AWS RDS configuration and connection pooling' },
    ],
    status: 'open',
    daysAgo: 4,
  },
  {
    title: 'Junior Software Engineer',
    company: 'Zenith EdTech',
    category: 'Junior Software Engineer',
    experienceLevel: 'Junior',
    employmentType: 'Full-time',
    jobType: 'full-time',
    location: 'Raleigh, NC (Hybrid)',
    salaryRange: '$75,000 - $90,000 / yr',
    minimumExperienceYears: 1,
    description: 'Zenith EdTech is looking for an enthusiastic Junior Software Engineer to contribute across our learning management system. Perfect for recent graduates or early-career developers eager to grow with strong mentorship.',
    responsibilities: 'Collaborate with senior engineers to implement user-facing features in React and backend services in Node.js or Python. Write comprehensive unit and integration tests. Participate in daily standups, code reviews, and sprint planning.',
    requiredSkills: [
      { skillName: 'JavaScript', normalizedName: 'JavaScript', category: 'Programming Language', importance: 'required', evidence: 'Solid understanding of modern JavaScript (ES6+)' },
      { skillName: 'React', normalizedName: 'React', category: 'Frontend', importance: 'required', evidence: 'Building responsive UI components and state management' },
      { skillName: 'Git', normalizedName: 'Git', category: 'Tools', importance: 'required', evidence: 'Git commits, branches, and pull requests' },
    ],
    preferredSkills: [
      { skillName: 'Node.js', normalizedName: 'Node.js', category: 'Backend', importance: 'preferred', evidence: 'Basic REST API creation' },
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'preferred', evidence: 'Scripting and algorithmic problem-solving' },
      { skillName: 'SQL', normalizedName: 'SQL', category: 'Database', importance: 'preferred', evidence: 'Basic SELECT queries and joins' },
    ],
    status: 'open',
    daysAgo: 1,
  },
  {
    title: 'Data Analyst Intern',
    company: 'HyperScale Logistics',
    category: 'Data Analytics',
    experienceLevel: 'Internship',
    employmentType: 'Internship',
    jobType: 'internship',
    location: 'Remote',
    salaryRange: '$30 - $40 / hr',
    minimumExperienceYears: 0,
    description: 'HyperScale Logistics is offering an immersive Data Analyst Internship. You will analyze warehouse throughput metrics, supply chain anomalies, and build executive reporting dashboards.',
    responsibilities: 'Extract and transform operational shipment metrics using SQL and Python. Clean messy telemetry datasets in Pandas. Build visual KPI dashboards and present findings to logistics managers.',
    requiredSkills: [
      { skillName: 'SQL', normalizedName: 'SQL', category: 'Database', importance: 'required', evidence: 'Writing queries, filtering datasets, and join operations' },
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'required', evidence: 'Data analysis and scripting' },
      { skillName: 'Pandas', normalizedName: 'Pandas', category: 'Data Analysis', importance: 'required', evidence: 'Dataframe manipulation and cleaning' },
    ],
    preferredSkills: [
      { skillName: 'PostgreSQL', normalizedName: 'PostgreSQL', category: 'Database', importance: 'preferred', evidence: 'Relational database querying' },
      { skillName: 'Git', normalizedName: 'Git', category: 'Tools', importance: 'preferred', evidence: 'Version controlling Jupyter notebooks and scripts' },
    ],
    status: 'open',
    daysAgo: 3,
  },
  {
    title: 'Generative AI Developer',
    company: 'Synthetix AI',
    category: 'Generative AI',
    experienceLevel: 'Senior',
    employmentType: 'Full-time',
    jobType: 'full-time',
    location: 'San Francisco, CA (Remote)',
    salaryRange: '$160,000 - $195,000 / yr',
    minimumExperienceYears: 4,
    description: 'Synthetix AI is pioneering contextual agentic workflows and multi-modal assistants for Fortune 500 enterprises. We are seeking a Generative AI Developer to lead our LLM integration team.',
    responsibilities: 'Architect robust RAG (Retrieval-Augmented Generation) pipelines, semantic vector indexes, and structured agent loops using LangChain and FastAPI. Implement model evaluation benchmarks, hallucination guards, and token efficiency optimizations.',
    requiredSkills: [
      { skillName: 'Python', normalizedName: 'Python', category: 'Programming Language', importance: 'required', evidence: 'Advanced asynchronous Python application development' },
      { skillName: 'FastAPI', normalizedName: 'FastAPI', category: 'Backend', importance: 'required', evidence: 'Streaming endpoints and microservices' },
      { skillName: 'Machine Learning', normalizedName: 'Machine Learning', category: 'Machine Learning', importance: 'required', evidence: 'Embedding spaces, vector search, and fine-tuning' },
      { skillName: 'PyTorch', normalizedName: 'PyTorch', category: 'Machine Learning', importance: 'required', evidence: 'Transformer architectures and inference quantization' },
    ],
    preferredSkills: [
      { skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', importance: 'preferred', evidence: 'Containerized deployment of LLM workers' },
      { skillName: 'Kubernetes', normalizedName: 'Kubernetes', category: 'DevOps', importance: 'preferred', evidence: 'Autoscaling GPU inference workloads' },
      { skillName: 'TypeScript', normalizedName: 'TypeScript', category: 'Frontend', importance: 'preferred', evidence: 'Frontend chat and generative UI streaming integrations' },
    ],
    status: 'open',
    daysAgo: 2,
  },
];

/**
 * Seed diverse, realistic sample job postings into MongoDB.
 * Prevents duplicates when called repeatedly.
 */
const seedSampleJobs = async () => {
  try {
    // 1. Ensure a designated sample recruiter exists to own the jobs
    let recruiter = await User.findOne({ email: 'recruiter@skillmatch.ai' });
    if (!recruiter) {
      recruiter = await User.create({
        name: 'SkillMatch Recruiter Team',
        email: 'recruiter@skillmatch.ai',
        password: 'Password123!',
        role: 'recruiter',
        status: 'active',
      });
      console.log('[INFO] Sample recruiter account created: recruiter@skillmatch.ai');
    }

    let createdCount = 0;
    let updatedCount = 0;

    for (const jobData of sampleJobs) {
      const { daysAgo, ...fields } = jobData;
      const postedDate = new Date(Date.now() - (daysAgo || 1) * 24 * 60 * 60 * 1000);

      // Check if job with this title and company already exists
      const existing = await Job.findOne({
        title: fields.title,
        company: fields.company,
      });

      if (!existing) {
        await Job.create({
          ...fields,
          recruiter: recruiter._id,
          postedDate,
          createdAt: postedDate,
          updatedAt: postedDate,
        });
        createdCount++;
      } else {
        // Update fields if missing (e.g. category, experienceLevel, salaryRange)
        await Job.updateOne(
          { _id: existing._id },
          {
            $set: {
              category: fields.category,
              experienceLevel: fields.experienceLevel,
              employmentType: fields.employmentType,
              salaryRange: fields.salaryRange,
              requiredSkills: fields.requiredSkills,
              preferredSkills: fields.preferredSkills,
              description: fields.description,
              responsibilities: fields.responsibilities,
              status: 'open',
            },
          }
        );
        updatedCount++;
      }
    }

    console.log(
      `[INFO] Sample jobs seeding completed: ${createdCount} created, ${updatedCount} verified/updated.`
    );
    return { success: true, createdCount, updatedCount };
  } catch (error) {
    console.error('[ERROR] Failed to seed sample jobs:', error.message);
    throw error;
  }
};

module.exports = { seedSampleJobs, sampleJobs };
