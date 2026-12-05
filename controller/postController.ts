import * as db from "../fake-db";

function getVoteSummary(votes: db.Vote[], userId?: number) {
  return {
    voteTotal: votes.reduce((total, vote) => total + vote.value, 0),
    userVote: votes.find((vote) => vote.user_id === userId)?.value ?? 0,
  };
}

function getPosts(n = 5, sub?: string, userId?: number) {
  return db.getPosts(n, sub).map((post) => ({
    ...post,
    creatorName: db.getUser(post.creator)?.uname,
    ...getVoteSummary(db.getVotesForPost(post.id), userId),
  }));
}

export { getPosts, getVoteSummary };

export { getPost, addComment, addPost, editPost, deletePost, getSubs, setVote } from "../fake-db";
