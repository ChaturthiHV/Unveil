function calculateVoteTrendingWeight(votedAt, referenceDate = new Date()) {
  const msPerDay = 1000 * 60 * 60 * 24;
  const ageInDays = Math.max(0, (referenceDate.getTime() - new Date(votedAt).getTime()) / msPerDay);
  return 1 / (1 + ageInDays);
}

function calculateCompetitionScore({
  entryVotes,
  totalCompetitionVotes,
  judgeAverageRaw,
  judgeMaxScore = 10,
  voteWeight = 0.4,
  judgeWeight = 0.6,
}) {
  const normalizedVoteShare =
    totalCompetitionVotes > 0 ? (entryVotes / totalCompetitionVotes) * 100 : 0;
  const normalizedJudgeScore =
    judgeMaxScore > 0 ? Math.min(100, Math.max(0, (judgeAverageRaw / judgeMaxScore) * 100)) : 0;

  const finalScore = normalizedVoteShare * voteWeight + normalizedJudgeScore * judgeWeight;

  return {
    normalizedVoteShare: Number(normalizedVoteShare.toFixed(2)),
    normalizedJudgeScore: Number(normalizedJudgeScore.toFixed(2)),
    finalScore: Number(finalScore.toFixed(2)),
  };
}

module.exports = { calculateVoteTrendingWeight, calculateCompetitionScore };
