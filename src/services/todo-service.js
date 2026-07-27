import { ApiError } from '../errors/api-error.js';
import { mapTodo } from '../mappers/api-mappers.js';

export function createTodoService({ repository }) {
  return {
    async list(userId, filters) {
      const todos = await repository.list(userId, filters);
      return todos.map(mapTodo);
    },

    async get(userId, todoId) {
      const todo = await repository.findById(userId, todoId);

      if (!todo) {
        throw new ApiError(404, 'Todo was not found', 'TODO_NOT_FOUND');
      }

      return mapTodo(todo);
    },

    async create(userId, input) {
      const todo = await repository.create(userId, input);
      return mapTodo(todo);
    },

    async update(userId, todoId, input) {
      const todo = await repository.update(userId, todoId, input);

      if (!todo) {
        throw new ApiError(404, 'Todo was not found', 'TODO_NOT_FOUND');
      }

      return mapTodo(todo);
    },

    async delete(userId, todoId) {
      const deleted = await repository.delete(userId, todoId);

      if (!deleted) {
        throw new ApiError(404, 'Todo was not found', 'TODO_NOT_FOUND');
      }
    },
  };
}
