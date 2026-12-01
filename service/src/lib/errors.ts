export class AppError extends Error {
  constructor(public status: number, public code: string, message: string, public fields?: Record<string, string[]>) { super(message); }
}
export function invalid(field: string, message = 'Please check this value.'): never {
  throw new AppError(400, 'VALIDATION_ERROR', 'Please check your input.', { [field]: [message] });
}
