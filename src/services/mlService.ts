/**
 * Simple ML-like recommendation logic using string similarity (TF-IDF style)
 */

export interface MatchResult {
  score: number;
  reasons: string[];
}

function calculateSimilarity(str1: string, str2: string): number {
  const words1 = str1.toLowerCase().split(/\W+/).filter(Boolean);
  const words2 = str2.toLowerCase().split(/\W+/).filter(Boolean);
  
  const set1 = new Set(words1);
  const set2 = new Set(words2);
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  return intersection.size / union.size;
}

export function getHackathonMatch(userSkills: string[], userInterests: string[], hackathon: any): MatchResult {
  let score = 0;
  const reasons: string[] = [];

  // Skill match
  const skillMatchCount = userSkills.filter(skill => 
    hackathon.requiredSkills.some((req: string) => req.toLowerCase() === skill.toLowerCase())
  ).length;
  
  if (skillMatchCount > 0) {
    const skillScore = (skillMatchCount / hackathon.requiredSkills.length) * 50;
    score += skillScore;
    reasons.push(`Matched ${skillMatchCount} required skills.`);
  }

  // Domain/Interest match
  const interestMatch = userInterests.some(interest => 
    hackathon.domain.toLowerCase().includes(interest.toLowerCase()) ||
    hackathon.description.toLowerCase().includes(interest.toLowerCase())
  );
  
  if (interestMatch) {
    score += 30;
    reasons.push(`Matches your interest in ${hackathon.domain}.`);
  }

  // Description similarity
  const descSim = calculateSimilarity(userInterests.join(' '), hackathon.description);
  score += descSim * 20;

  return { 
    score: Math.min(Math.round(score), 100), 
    reasons 
  };
}

export function getTeammateMatch(userSkills: string[], targetUser: any): MatchResult {
  let score = 0;
  const reasons: string[] = [];

  // Complementary skills logic
  const complementarySkills = targetUser.skills.filter((skill: string) => !userSkills.includes(skill));
  
  if (complementarySkills.length > 0) {
    score += 40;
    reasons.push(`Has complementary skills: ${complementarySkills.slice(0, 2).join(', ')}.`);
  }

  // Shared interests
  // (Assuming we have user interests too)
  
  // Experience level balance
  // (Assuming we want a mix of experience)

  // Random factor for demo variety
  score += Math.random() * 20;

  return { 
    score: Math.min(Math.round(score + 40), 100), 
    reasons 
  };
}
