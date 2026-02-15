import { VacationRequestType } from '../models/vacation-request';
import { ValidationError, ValidationErrorField } from '../middleware/error-handler';

/**
 * Validation Utility Functions
 */

export const validateRequired = (value: string | undefined | null, fieldName: string): ValidationErrorField | null => {
  if (value === undefined || value === null || value === '') {
    return {
      name: fieldName,
      message: `${fieldName}を入力してください。`,
    };
  }
  return null;
};

export const validateMaxLength = (
  value: string,
  maxLength: number,
  fieldName: string
): ValidationErrorField | null => {
  if (value && value.length > maxLength) {
    return {
      name: fieldName,
      message: `${fieldName}は${maxLength}文字以内で入力してください。`,
    };
  }
  return null;
};

export const validateDateFormat = (
  value: string,
  fieldName: string
): ValidationErrorField | null => {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(value)) {
    return {
      name: fieldName,
      message: `${fieldName}はYYYY-MM-DD形式で入力してください。`,
    };
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return {
      name: fieldName,
      message: `${fieldName}は有効な日付を入力してください。`,
    };
  }

  return null;
};

export const validateDateRange = (
  startDate: string,
  endDate: string
): ValidationErrorField | null => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start > end) {
    return {
      name: 'endDate',
      message: '終了日は開始日以降の日付を入力してください。',
    };
  }

  return null;
};

export const validateVacationType = (
  type: string,
  fieldName: string
): ValidationErrorField | null => {
  const validTypes = Object.values(VacationRequestType);
  if (!validTypes.includes(type as VacationRequestType)) {
    return {
      name: fieldName,
      message: `${fieldName}が不正です。有効な値: ${validTypes.join(', ')}`,
    };
  }
  return null;
};

/**
 * Throw ValidationError if there are any validation errors
 */
export const throwIfValidationErrors = (errors: (ValidationErrorField | null)[]): void => {
  const validErrors = errors.filter((e) => e !== null) as ValidationErrorField[];
  if (validErrors.length > 0) {
    throw new ValidationError(validErrors);
  }
};
