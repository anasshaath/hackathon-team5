import type { RequestHandler } from 'express';
import * as service from '../services/courses.service.js';
import { id, object } from '../lib/validation.js';

export const categories: RequestHandler = async (req, res) => {
  object(req.query, []);
  res.json({ data: { categories: await service.categories() } });
};
export const catalog: RequestHandler = async (req, res) => {
  object(req.query, ['categoryId']);
  const categoryId = req.query.categoryId === undefined ? undefined : id(req.query.categoryId, 'categoryId');
  res.json({ data: { courses: await service.catalog(categoryId) } });
};
export const detail: RequestHandler = async (req, res) => res.json({ data: { course: await service.publicDetail(id(req.params.courseId)) } });
export const listOwned: RequestHandler = async (_req, res) => res.json({ data: { courses: await service.listOwned(res.locals.user) } });
export const getOwned: RequestHandler = async (req, res) => res.json({ data: { course: service.managed(await service.owned(id(req.params.courseId), res.locals.user)) } });
export const create: RequestHandler = async (req, res) => res.status(201).json({ data: { course: await service.create(req.body, res.locals.user) } });
export const update: RequestHandler = async (req, res) => res.json({ data: { course: await service.update(id(req.params.courseId), req.body, res.locals.user) } });
export const publish: RequestHandler = async (req, res) => res.json({ data: { course: await service.publish(id(req.params.courseId), res.locals.user) } });
export const sectionCreate: RequestHandler = async (req, res) => res.status(201).json({ data: { section: await service.saveSection(id(req.params.courseId), null, req.body, res.locals.user) } });
export const sectionUpdate: RequestHandler = async (req, res) => res.json({ data: { section: await service.saveSection(id(req.params.courseId), id(req.params.sectionId), req.body, res.locals.user) } });
export const reorder: RequestHandler = async (req, res) => res.json({ data: { sections: await service.reorder(id(req.params.courseId), req.body, res.locals.user) } });
export const enroll: RequestHandler = async (req, res) => res.json({ data: { enrollment: await service.enroll(id(req.params.courseId), res.locals.user) } });
export const content: RequestHandler = async (req, res) => res.json({ data: { section: await service.content(id(req.params.courseId), id(req.params.sectionId), res.locals.user) } });
export const complete: RequestHandler = async (req, res) => res.json({ data: await service.complete(id(req.params.courseId), id(req.params.sectionId), res.locals.user) });
export const studentCourses: RequestHandler = async (_req, res) => res.json({ data: { enrollments: await service.studentCourses(res.locals.user) } });
export const students: RequestHandler = async (req, res) => res.json({ data: { students: await service.students(id(req.params.courseId), res.locals.user) } });
