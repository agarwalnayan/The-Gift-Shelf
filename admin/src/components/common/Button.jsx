import { forwardRef } from 'react';

const variantClasses = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  outline: 'btn-secondary',
};

const Button = forwardRef(function Button({
  variant = 'primary',
  className = '',
  children,
  isLoading = false,
  disabled = false,
  type = 'button',
  ...props
}, ref) {
  return (
    <button
      ref={ref}
      {...props}
      type={type}
      className={`${variantClasses[variant]} ${className}`.trim()}
      disabled={isLoading || disabled}
      aria-busy={isLoading || undefined}
    >
      {isLoading ? 'Please wait…' : children}
    </button>
  );
});

export default Button;
