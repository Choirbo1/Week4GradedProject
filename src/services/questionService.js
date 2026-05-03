import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Tag from '../models/Tag.js';
import { handleVote } from './voteService.js';
import { createAppError } from '../utils/createAppError.js';

export const getAllQuestionsService = async () => {
	const questions = await Question.find({})
		.populate({ path: 'author', select: 'name' })
		.populate('tags')
		.sort({ createdAt: -1 });

	if (!questions || questions.length === 0) {
		throw createAppError('No questions found', 404);
	}

	const questionsWithCount = await Promise.all(
		questions.map(async (question) => {
			const answerCount = await Answer.countDocuments({ questionId: question._id });
			return { ...question.toObject(), answerCount };
		})
	);

	return questionsWithCount;
};

export const getQuestionByIdService = async (id) => {
	const question = await Question.findByIdAndUpdate(
		id,
		{ $inc: { views: 1 } },
		{ new: true }
	)
		.populate({ path: 'author', select: 'name' })
		.populate('tags');

	if (!question) {
		throw createAppError('Question not found', 404);
	}

	const answers = await Answer.find({ questionId: question._id }).sort({ createdAt: -1 });

	return {
		...question.toObject(),
		answers,
	};
};

export const createQuestionService = async (title, description, tags, author) => {
	if (!title || !description || !author) {
		throw createAppError('Title, description, and author are required', 400);
	}

	const tagNames = String(tags ?? '')
		.split(',')
		.map((tag) => tag.trim())
		.filter(Boolean);

	const uniqueTagNames = [...new Set(tagNames)];

	const tagDocuments = await Promise.all(
		uniqueTagNames.map(async (tagName) => {
			const normalizedName = tagName.toLowerCase();

			return Tag.findOneAndUpdate(
				{ name: normalizedName },
				{ $setOnInsert: { name: normalizedName } },
				{ new: true, upsert: true }
			);
		})
	);

	const question = await Question.create({
		title,
		description,
		tags: tagDocuments.map((tag) => tag._id),
		author,
	});

	const populatedQuestion = await Question.findById(question._id)
		.populate({ path: 'author', select: 'name' })
		.populate('tags');

	return populatedQuestion;
};

export const updateQuestionService = async (id, title, description, tags, loggedInUser) => {
	const question = await Question.findById(id);

	if (!question) {
		throw createAppError('Question not found', 404);
	}

	const requesterId = loggedInUser?.id ?? loggedInUser?._id ?? loggedInUser?.userId;
	const isOwner = requesterId && question.author.toString() === String(requesterId);
	const isAdmin = Boolean(loggedInUser?.isAdmin);

	if (!isOwner && !isAdmin) {
		throw createAppError('Not authorized to update this question', 403);
	}

	const tagNames = String(tags ?? '')
		.split(',')
		.map((tag) => tag.trim())
		.filter(Boolean);

	const uniqueTagNames = [...new Set(tagNames)];

	const tagDocuments = await Promise.all(
		uniqueTagNames.map(async (tagName) => {
			const normalizedName = tagName.toLowerCase();

			return Tag.findOneAndUpdate(
				{ name: normalizedName },
				{ $setOnInsert: { name: normalizedName } },
				{ new: true, upsert: true }
			);
		})
	);

	const updatedQuestion = await Question.findByIdAndUpdate(
		id,
		{
			title,
			description,
			tags: tagDocuments.map((tag) => tag._id),
		},
		{ new: true, runValidators: true }
	)
		.populate({ path: 'author', select: 'name' })
		.populate('tags');

	return updatedQuestion;
};

export const deleteQuestionService = async (id, loggedInUser) => {
	const question = await Question.findById(id);

	if (!question) {
		throw createAppError('Question not found', 404);
	}

	const requesterId = loggedInUser?.id ?? loggedInUser?._id ?? loggedInUser?.userId;
	const isOwner = requesterId && question.author.toString() === String(requesterId);
	const isAdmin = Boolean(loggedInUser?.isAdmin);

	if (!isOwner && !isAdmin) {
		throw createAppError('Not authorized to delete this question', 403);
	}

	await Answer.deleteMany({ questionId: question._id });
	await Question.findByIdAndDelete(id);

	return { message: 'Question and related answers deleted successfully' };
};

export const upvoteQuestionService = async (questionId, userId) => {
	const result = await handleVote(Question, questionId, userId, 'upvote');

	if (!result) {
		throw createAppError('Failed to upvote question', 400);
	}

	return result;
};

export const downvoteQuestionService = async (questionId, userId) => {
	const result = await handleVote(Question, questionId, userId, 'downvote');

	if (!result) {
		throw createAppError('Failed to downvote question', 400);
	}

	return result;
};