import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const PasswordInput = forwardRef(function PasswordInput({ className, ...inputProps }, ref) {
  const [isVisible, setIsVisible] = useState(false);
  const actionLabel = isVisible ? 'Hide password' : 'Show password';

  return (
    <div className="relative">
      <input
        {...inputProps}
        ref={ref}
        type={isVisible ? 'text' : 'password'}
        className={className}
      />
      <button
        type="button"
        onClick={() => setIsVisible((visible) => !visible)}
        aria-label={actionLabel}
        aria-pressed={isVisible}
        title={actionLabel}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-gray-500 hover:text-[#1877F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1877F2]"
      >
        {isVisible ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
});

export default PasswordInput;
