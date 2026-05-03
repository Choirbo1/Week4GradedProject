import Answer from '../models/Answer.js';
import { handleVote } from './voteService.js';
import { createAppError } from '../utils/createAppError.js';

export const getAnswersByQuestionIdService = async (questionId) => {
	const answers = await Answer.find({ questionId })
		.populate({ path: 'author', select: 'name' })
		.sort({ createdAt: -1 });

	if (!answers || answers.length === 0) {
		throw createAppError('No answers found for this question', 404);
	}

	return answers;
};

export const createAnswerService = async (questionId, answerText, author) => {
	if (!questionId || !answerText || !author) {
		throw createAppError('Question ID, answer text, and author are required', 400);
	}

	const answer = await Answer.create({
		questionId,
		answerText,
		author,
	});

	const populatedAnswer = await Answer.findById(answer._id).populate({ path: 'author', select: 'name' });

	return populatedAnswer;
};

export const updateAnswerService = async (answerId, answerText, loggedInUser) => {
	const answer = await Answer.findById(answerId);

	if (!answer) {
		throw createAppError('Answer not found', 404);
	}

	const requesterId = loggedInUser?.id ?? loggedInUser?._id ?? loggedInUser?.userId;
	const isOwner = requesterId && answer.author.toString() === String(requesterId);
	const isAdmin = Boolean(loggedInUser?.isAdmin);

	if (!isOwner && !isAdmin) {
		throw createAppError('Not authorized to update this answer', 403);
	}

	const updatedAnswer = await Answer.findByIdAndUpdate(
		answerId,
		{ answerText },
		{ new: true, runValidators: true }
	).populate({ path: 'author', select: 'name' });

	return updatedAnswer;
};

export const deleteAnswerService = async (answerId, loggedInUser) => {
	const answer = await Answer.findById(answerId);

	if (!answer) {
		throw createAppError('Answer not found', 404);
	}

	const requesterId = loggedInUser?.id ?? loggedInUser?._id ?? loggedInUser?.userId;
	const isOwner = requesterId && answer.author.toString() === String(requesterId);
	const isAdmin = Boolean(loggedInUser?.isAdmin);

	if (!isOwner && !isAdmin) {
		throw createAppError('Not authorized to delete this answer', 403);
	}

	await Answer.findByIdAndDelete(answerId);

	return { message: 'Answer deleted successfully' };
};

export const upvoteAnswerService = async (answerId, userId) => {
	const result = await handleVote(Answer, answerId, userId, 'upvote');

	if (!result) {
		throw createAppError('Failed to upvote answer', 400);
	}

	return result;
};

export const downvoteAnswerService = async (answerId, userId) => {
	const result = await handleVote(Answer, answerId, userId, 'downvote');

	if (!result) {
		throw createAppError('Failed to downvote answer', 400);
	}

	return result;
};