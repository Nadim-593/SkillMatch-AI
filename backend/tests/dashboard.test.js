const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/server');
const User = require('../src/models/User');
const CVDocument = require('../src/models/CVDocument');
const CandidateProfile = require('../src/models/CandidateProfile');
const Job = require('../src/models/Job');
const MatchResult = require('../src/models/MatchResult');

const TEST_DB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/skillmatch_test';

let candidate1Token = '';
let candidate1User = null;
let candidate2Token = '';
let candidate2User = null;
let recruiterUser = null;
let testJob1 = null;
let testJob2 = null;

beforeAll(async () => {
  await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
  await User.deleteMany({ email: /@dashtest\.com$/ });
  await CandidateProfile.deleteMany({});
  await CVDocument.deleteMany({});
  await MatchResult.deleteMany({});
  await Job.deleteMany({ company: 'DashTest Corp' });

  // 1. Create Candidate 1
  const c1Res = await request(app).post('/api/v1/auth/register').send({
    name: 'Alice DashCandidate',
    email: 'alice@dashtest.com',
    password: 'Password123!',
    role: 'candidate',
  });
  candidate1Token = c1Res.body.token;
  candidate1User = c1Res.body.user;

  // 2. Create Candidate 2 (for multi-tenant isolation testing)
  const c2Res = await request(app).post('/api/v1/auth/register').send({
    name: 'Bob DashCandidate',
    email: 'bob@dashtest.com',
    password: 'Password123!',
    role: 'candidate',
  });
  candidate2Token = c2Res.body.token;
  candidate2User = c2Res.body.user;

  // 3. Create Recruiter
  const rRes = await request(app).post('/api/v1/auth/register').send({
    name: 'Recruiter Ray',
    email: 'recruiter@dashtest.com',
    password: 'Password123!',
    role: 'recruiter',
  });
  recruiterUser = rRes.body.user;

  // 4. Seed 2 jobs
  testJob1 = await Job.create({
    recruiter: recruiterUser._id,
    title: 'Python Backend Engineer',
    company: 'DashTest Corp',
    category: 'Backend',
    description: 'Build robust Python microservices',
    requiredSkills: [{ skillName: 'Python', normalizedName: 'Python', importance: 'required' }],
    status: 'open',
  });

  testJob2 = await Job.create({
    recruiter: recruiterUser._id,
    title: 'Frontend React Developer',
    company: 'DashTest Corp',
    category: 'Frontend',
    description: 'Build sleek interfaces with React',
    requiredSkills: [{ skillName: 'React', normalizedName: 'React', importance: 'required' }],
    status: 'open',
  });
});

afterAll(async () => {
  await User.deleteMany({ email: /@dashtest\.com$/ });
  await CandidateProfile.deleteMany({});
  await CVDocument.deleteMany({});
  await MatchResult.deleteMany({});
  await Job.deleteMany({ company: 'DashTest Corp' });
  await mongoose.connection.close();
});

describe('Candidate Dashboard Summary API (/api/v1/candidates/dashboard-summary)', () => {
  test('1. New candidate with no CV: returns not_uploaded and pathway not_set', async () => {
    const res = await request(app)
      .get('/api/v1/candidates/dashboard-summary')
      .set('Authorization', `Bearer ${candidate1Token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const { cv, jobs, matchReports, careerPathway } = res.body.summary;

    // CV Extraction Card state
    expect(cv.uploaded).toBe(false);
    expect(cv.status).toBe('not_uploaded');
    expect(cv.skillsCount).toBe(0);
    expect(cv.message).toBe('Upload your CV to get started.');

    // Available Jobs Card state
    expect(jobs.activeCount).toBeGreaterThanOrEqual(2);

    // Match Reports Card state
    expect(matchReports.total).toBe(0);
    expect(matchReports.lastMatchedAt).toBeNull();

    // Target Pathway Card state
    expect(careerPathway.status).toBe('not_set');
    expect(careerPathway.targetRole).toBeNull();
    expect(careerPathway.message).toContain('Upload your CV');
  });

  test('2. Candidate with failed CV extraction: returns failed status with error message', async () => {
    // Simulate a failed CV upload
    const failedCv = await CVDocument.create({
      candidate: candidate1User._id,
      originalFilename: 'corrupted-resume.pdf',
      safeFilename: 'corrupted-123.pdf',
      mimeType: 'application/pdf',
      fileSize: 1024,
      uploadPath: '/tmp/corrupted.pdf',
      extractionStatus: 'failed',
      errorMessage: 'Corrupted PDF document could not be decoded',
    });

    const res = await request(app)
      .get('/api/v1/candidates/dashboard-summary')
      .set('Authorization', `Bearer ${candidate1Token}`);

    expect(res.status).toBe(200);
    const { cv, careerPathway } = res.body.summary;
    expect(cv.uploaded).toBe(true);
    expect(cv.status).toBe('failed');
    expect(cv.errorMessage).toContain('Corrupted PDF');
    expect(careerPathway.status).toBe('not_set');

    // Clean up failed CV
    await CVDocument.deleteOne({ _id: failedCv._id });
  });

  test('3. Candidate with completed CV extraction but NO match history: returns ready_to_explore', async () => {
    // Create successful CV document
    const validCv = await CVDocument.create({
      candidate: candidate1User._id,
      originalFilename: 'alice-resume.pdf',
      safeFilename: 'alice-123.pdf',
      mimeType: 'application/pdf',
      fileSize: 2048,
      uploadPath: '/tmp/alice.pdf',
      extractionStatus: 'completed',
      extractedSkillsSummary: ['Python', 'FastAPI', 'PostgreSQL'],
    });

    // Create CandidateProfile with confirmedSkills
    await CandidateProfile.findOneAndUpdate(
      { user: candidate1User._id },
      {
        user: candidate1User._id,
        currentCv: validCv._id,
        headline: 'Python Backend Specialist',
        confirmedSkills: [
          { skillName: 'Python', normalizedName: 'Python', category: 'Backend', confidence: 0.9 },
          { skillName: 'FastAPI', normalizedName: 'FastAPI', category: 'Backend', confidence: 0.85 },
          { skillName: 'PostgreSQL', normalizedName: 'PostgreSQL', category: 'Database', confidence: 0.8 },
        ],
        profileCompleted: true,
      },
      { upsert: true }
    );

    const res = await request(app)
      .get('/api/v1/candidates/dashboard-summary')
      .set('Authorization', `Bearer ${candidate1Token}`);

    expect(res.status).toBe(200);
    const { cv, matchReports, careerPathway } = res.body.summary;

    expect(cv.uploaded).toBe(true);
    expect(cv.status).toBe('completed');
    expect(cv.skillsCount).toBe(3);
    expect(cv.filename).toBe('alice-resume.pdf');

    expect(matchReports.total).toBe(0);

    // Target Pathway: ready_to_explore
    expect(careerPathway.status).toBe('ready_to_explore');
    expect(careerPathway.message).toBe('Ready to Explore');
    expect(careerPathway.suggestedCategories).toContain('Backend');
  });

  test('4. Adding a new job dynamically increases the active jobs count', async () => {
    const initialRes = await request(app)
      .get('/api/v1/candidates/dashboard-summary')
      .set('Authorization', `Bearer ${candidate1Token}`);

    const countBefore = initialRes.body.summary.jobs.activeCount;

    // Create a 3rd job
    const newJob = await Job.create({
      recruiter: recruiterUser._id,
      title: 'DevOps Specialist',
      company: 'DashTest Corp',
      category: 'DevOps',
      description: 'Docker and CI/CD pipelines',
      requiredSkills: [{ skillName: 'Docker', normalizedName: 'Docker' }],
      status: 'open',
    });

    const afterRes = await request(app)
      .get('/api/v1/candidates/dashboard-summary')
      .set('Authorization', `Bearer ${candidate1Token}`);

    expect(afterRes.body.summary.jobs.activeCount).toBe(countBefore + 1);

    await Job.deleteOne({ _id: newJob._id });
  });

  test('5. Generating match reports updates match count and activates target pathway', async () => {
    // Create first MatchResult
    await MatchResult.create({
      candidate: candidate1User._id,
      job: testJob1._id,
      overallScore: 88,
      skillOverlapScore: 90,
      semanticSimilarityScore: 85,
      matchedSkills: [{ skillName: 'Python', normalizedName: 'Python', category: 'Backend', status: 'matched' }],
      missingSkills: [{ skillName: 'Docker', normalizedName: 'Docker', category: 'DevOps', status: 'missing' }],
    });

    const res1 = await request(app)
      .get('/api/v1/candidates/dashboard-summary')
      .set('Authorization', `Bearer ${candidate1Token}`);

    expect(res1.body.summary.matchReports.total).toBe(1);
    expect(res1.body.summary.matchReports.lastMatchedAt).not.toBeNull();

    // Pathway is now active with target role
    expect(res1.body.summary.careerPathway.status).toBe('active');
    expect(res1.body.summary.careerPathway.targetRole).toBe('Python Backend Engineer');
    expect(res1.body.summary.careerPathway.topScore).toBe(88);
    expect(res1.body.summary.careerPathway.recommendedSkills).toContain('Docker');

    // Create second MatchResult with lower score
    await MatchResult.create({
      candidate: candidate1User._id,
      job: testJob2._id,
      overallScore: 45,
      skillOverlapScore: 30,
      semanticSimilarityScore: 60,
      matchedSkills: [],
      missingSkills: [{ skillName: 'React', normalizedName: 'React', category: 'Frontend', status: 'missing' }],
    });

    const res2 = await request(app)
      .get('/api/v1/candidates/dashboard-summary')
      .set('Authorization', `Bearer ${candidate1Token}`);

    expect(res2.body.summary.matchReports.total).toBe(2);
    // Highest scoring role remains top target
    expect(res2.body.summary.careerPathway.targetRole).toBe('Python Backend Engineer');
    expect(res2.body.summary.careerPathway.topScore).toBe(88);
  });

  test('6. Multi-tenant data isolation: Candidate 2 sees only their own empty dashboard metrics', async () => {
    const res = await request(app)
      .get('/api/v1/candidates/dashboard-summary')
      .set('Authorization', `Bearer ${candidate2Token}`);

    expect(res.status).toBe(200);
    const { cv, matchReports, careerPathway } = res.body.summary;

    // Bob has no CV uploaded
    expect(cv.uploaded).toBe(false);
    expect(cv.status).toBe('not_uploaded');
    expect(cv.skillsCount).toBe(0);

    // Bob has 0 match reports (Alice has 2)
    expect(matchReports.total).toBe(0);
    expect(careerPathway.status).toBe('not_set');
  });
});
