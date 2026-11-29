'use client';

import { forwardRef, type ButtonHTMLAttributes, type AnchorHTMLAttributes, isValidElement, cloneElement } from 'react';
import { cn } from '@/lib/utils';

type ButtonBaseProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'href'>;

export interface ButtonProps extends ButtonBaseProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  fullWidth?: boolean;
  href?: string;
  asChild?: boolean;
}

const buttonPropsToOmit = ['href', 'asChild', 'variant', 'size', 'isLoading', 'fullWidth'] as const;

const variantStyles = {
  primary: 'bg-orange-700 text-white hover:bg-orange-800 focus:ring-orange-600',
  secondary: 'bg-navy text-white hover:bg-navy/90 focus:ring-navy-500',
  danger: 'bg-red-700 text-white hover:bg-red-800 focus:ring-red-600',
  outline: 'border-2 border-navy text-navy hover:bg-navy/5 focus:ring-navy-500',
  ghost: 'text-navy hover:bg-navy/5 focus:ring-navy-500',
};

const sizeStyles = {
  sm: 'px-3 py-2.5 text-sm gap-1.5 min-h-[44px]',
  md: 'px-4 py-2.5 text-base gap-2 min-h-[44px]',
  lg: 'px-6 py-3 text-lg gap-2.5 min-h-[44px]',
  xl: 'px-8 py-4 text-xl gap-3 min-h-[44px]',
};

const loadingSpinner = (
  <svg
    className="animate-spin h-4 w-4 mr-2"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      disabled,
      className,
      href,
      asChild,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;
    const isLink = !!href;

    const baseStyles = cn(
      'inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-2',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      'active:scale-[0.98]',
      variantStyles[variant],
      sizeStyles[size],
      fullWidth && 'w-full',
      className
    );

    const allowedAnchorProps = [
      'id',
      'className',
      'style',
      'role',
      'tabIndex',
      'onClick',
      'onMouseDown',
      'onMouseUp',
      'onFocus',
      'onBlur',
      'onKeyDown',
      'onKeyUp',
      'onMouseEnter',
      'onMouseLeave',
      'aria-disabled',
      'aria-label',
      'aria-describedby',
      'rel',
      'target',
      'download',
      'hreflang',
      'type',
      'ping',
      'referrerPolicy',
    ] as const;

    const linkProps = Object.fromEntries(
      Object.entries(props).filter(([key]) => allowedAnchorProps.includes(key as any))
    ) as AnchorHTMLAttributes<HTMLAnchorElement>;

    if (asChild) {
      const child = children;

      if (isValidElement(child)) {
        const childProps = child.props;
        const childHref = childProps.href;

        if (childHref) {
          const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
            if (isDisabled) {
              e.preventDefault();
              return;
            }
            if (childProps.onClick) {
              childProps.onClick(e);
            }
          };

          return cloneElement(child as React.ReactElement<any>, {
            ...childProps,
            ref,
            className: cn(baseStyles, childProps.className),
            'aria-disabled': isDisabled,
            tabIndex: isDisabled ? -1 : childProps.tabIndex,
            onClick: handleClick,
            ...linkProps,
            children: isLoading ? [loadingSpinner, childProps.children] : childProps.children,
          } as Record<string, unknown>);
        }

        return cloneElement(child as React.ReactElement<any>, {
          ...childProps,
          ref,
          className: cn(baseStyles, childProps.className),
          disabled: isDisabled,
          ...props,
          children: isLoading ? [loadingSpinner, childProps.children] : childProps.children,
        });
      }

      return (
        <button
          ref={ref as React.Ref<HTMLButtonElement> | undefined}
          disabled={isDisabled}
          className={baseStyles}
          {...props}
        >
          {isLoading && loadingSpinner}
          {children}
        </button>
      );
    }

    if (isLink) {
      const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (isDisabled) {
          e.preventDefault();
          return;
        }
        if (linkProps.onClick) {
          linkProps.onClick(e);
        }
      };

      return (
        <a
          ref={ref as any}
          href={href}
          className={baseStyles}
          aria-disabled={isDisabled}
          tabIndex={isDisabled ? -1 : undefined}
          onClick={handleClick}
          {...linkProps}
        >
          {isLoading && loadingSpinner}
          {children}
        </a>
      );
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement> | undefined}
        disabled={isDisabled}
        className={baseStyles}
        {...props}
      >
        {isLoading && loadingSpinner}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';