const variantClasses = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
};

const Button = ({ variant = 'primary', className = '', children, isLoading = false, disabled = false, type = 'button', ...props }) => {
  return (
    <button
      {...props}
      type={type}
      className={`${variantClasses[variant]} ${className}`.trim()}
      disabled={isLoading || disabled}
    >
      {isLoading ? 'Please wait…' : children}
    </button>
  );
};

export default Button;
