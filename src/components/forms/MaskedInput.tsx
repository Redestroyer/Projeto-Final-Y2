'use client';

import { forwardRef, useCallback, useRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { CPF_MASK, PHONE_MASK, DATE_MASK, CREF_MASK, CURRENCY_MASK, type MaskKey } from '@/lib/masks';

interface MaskedInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label?: string;
  error?: string;
  helperText?: string;
  mask: MaskKey;
  value: string;
  onChange: (value: string, rawValue: string) => void;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

interface MaskConfig {
  format: (value: string) => string;
  unformat: (value: string) => string;
  validate: (value: string) => boolean;
  maxRawLength: number;
  maxFormattedLength: number;
}

const MASK_CONFIGS: Record<MaskKey, MaskConfig> = {
  cpf: CPF_MASK,
  phone: PHONE_MASK,
  date: DATE_MASK,
  cref: CREF_MASK,
  currency: CURRENCY_MASK,
};

export const MaskedInput = forwardRef<HTMLInputElement, MaskedInputProps>(
  (
    {
      label,
      error,
      helperText,
      mask,
      value,
      onChange,
      fullWidth = true,
      leftIcon,
      rightIcon,
      className,
      id,
      name,
      type = 'text',
      ...props
    },
    ref
  ) => {
    const maskConfig = MASK_CONFIGS[mask];
    const inputId = id || `masked-${mask}`;
    const cursorRef = useRef<number>(0);

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target;
        const rawValue = input.value;
        const formattedValue = maskConfig.format(rawValue);

        
        const rawLength = rawValue.length;
        const formattedLength = formattedValue.length;
        const diff = formattedLength - rawLength;

        
        const selectionStart = e.target.selectionStart ?? 0;
        cursorRef.current = Math.min(selectionStart + diff, formattedLength);

        
        input.value = formattedValue;
        onChange(formattedValue, maskConfig.unformat(formattedValue));
      },
      [maskConfig, onChange]
    );

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        
        const allowedKeys = [
          'Backspace',
          'Delete',
          'ArrowLeft',
          'ArrowRight',
          'Tab',
          'Home',
          'End',
          'Enter',
        ];
        if (allowedKeys.includes(e.key)) return;

        
        if (e.ctrlKey || e.metaKey) return;

        
        if (!/^\d$/.test(e.key)) {
          e.preventDefault();
        }
      },
      []
    );

    const handleFocus = useCallback(() => {
      
      setTimeout(() => {
        if (ref && typeof ref === 'object' && 'current' in ref) {
          const input = ref.current;
          if (input && !input.value) {
            input.setSelectionRange(0, 0);
          }
        }
      }, 0);
    }, [ref]);

    const handlePaste = useCallback(
      (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text');
        const digitsOnly = pasteData.replace(/\D/g, '').slice(0, maskConfig.maxRawLength);
        const formatted = maskConfig.format(digitsOnly);
        e.currentTarget.value = formatted;
        onChange(formatted, maskConfig.unformat(formatted));
      },
      [maskConfig, onChange]
    );

    return (
      <div className={cn('w-full', fullWidth && 'w-full')}>
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-text-primary mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            name={name}
            type={type}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onFocus={handleFocus}
            className={cn(
              'w-full rounded-lg border bg-white text-text-primary',
              'placeholder:text-text-secondary',
              'transition-colors duration-200',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              'disabled:bg-gray-neutral disabled:cursor-not-allowed',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              error
                ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                : 'border-border focus:ring-orange-500 focus:border-orange-500',
              'px-4 py-2.5 text-base',
              className
            )}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
            placeholder={mask === 'cpf' ? '000.000.000-00' : mask === 'phone' ? '(00) 00000-0000' : mask === 'date' ? 'DD/MM/AAAA' : undefined}
            maxLength={maskConfig.maxFormattedLength}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-text-secondary">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="mt-1.5 text-sm text-text-secondary">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

MaskedInput.displayName = 'MaskedInput';

export { CPF_MASK, PHONE_MASK, DATE_MASK } from '@/lib/masks';