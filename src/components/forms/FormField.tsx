'use client';

import { forwardRef } from 'react';
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { SelectOption } from '@/components/ui/Select';

export interface FormFieldProps {
  label: string;
  name: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function FormField({ label, name, error, helperText, required, className, children }: FormFieldProps) {
  return (
    <div className={cn('w-full', className)}>
      <label htmlFor={name} className="block text-sm font-medium text-text-primary mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
      </label>
      <div id={`${name}-field`}>
        {children}
        {error && (
          <p id={`${name}-error`} className="mt-1.5 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${name}-helper`} className="mt-1.5 text-sm text-text-secondary">
            {helperText}
          </p>
        )}
      </div>
    </div>
  );
}

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'date';
  fullWidth?: boolean;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  (
    {
      label,
      name,
      error,
      helperText,
      required,
      leftIcon,
      rightIcon,
      type = 'text',
      fullWidth = true,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || name;

    return (
      <FormField label={label} name={name} error={error} helperText={helperText} required={required}>
        <Input
          ref={ref}
          id={inputId}
          name={name}
          type={type}
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          fullWidth={fullWidth}
          className={className}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
      </FormField>
    );
  }
);

FormInput.displayName = 'FormInput';

export interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  options: SelectOption[];
  placeholder?: string;
  fullWidth?: boolean;
  mdColSpan?: number;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
  (
    {
      label,
      name,
      error,
      helperText,
      required,
      options,
      placeholder,
      fullWidth = true,
      mdColSpan,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || name;

    return (
      <FormField label={label} name={name} error={error} helperText={helperText} required={required} className={mdColSpan ? `md:col-span-${mdColSpan}` : undefined}>
        <Select
          ref={ref}
          id={selectId}
          name={name}
          options={options}
          placeholder={placeholder}
          fullWidth={fullWidth}
          className={className}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${selectId}-error` : helperText ? `${selectId}-helper` : undefined}
          {...props}
        />
      </FormField>
    );
  }
);

FormSelect.displayName = 'FormSelect';

export interface FormTextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  name: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  fullWidth?: boolean;
  rows?: number;
  id?: string;
}

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  (
    {
      label,
      name,
      error,
      helperText,
      required,
      fullWidth = true,
      rows = 4,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const textareaId = id || name;

    return (
      <FormField label={label} name={name} error={error} helperText={helperText} required={required}>
        <Textarea
          ref={ref}
          id={textareaId}
          name={name}
          rows={rows}
          fullWidth={fullWidth}
          className={className}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${textareaId}-error` : helperText ? `${textareaId}-helper` : undefined}
          {...props}
        />
      </FormField>
    );
  }
);

FormTextarea.displayName = 'FormTextarea';

export interface FormCheckboxProps {
  label: string;
  name: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export function FormCheckbox({
  label,
  name,
  error,
  helperText,
  required,
  checked = false,
  onChange,
  className,
}: FormCheckboxProps) {
  const checkboxId = name;

  return (
    <FormField label={label} name={name} error={error} helperText={helperText} required={required}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          id={checkboxId}
          name={name}
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          className={cn(
            'mt-1 h-4 w-4 rounded border-gray-300 text-orange-600',
            'focus:ring-2 focus:ring-orange-500 focus:ring-offset-2',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${checkboxId}-error` : helperText ? `${checkboxId}-helper` : undefined}
        />
        <label htmlFor={checkboxId} className="text-sm text-text-primary cursor-pointer">
          {label}
        </label>
      </div>
    </FormField>
  );
}