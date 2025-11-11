import { useFleetTheme } from '../../lib/ui';
import { useAuth } from '../../lib/auth/AuthProvider';

export const SignInButton = () => {
  const theme = useFleetTheme();
  const { signIn, error, status } = useAuth();

  return (
    <div
      style={{
        display: 'grid',
        gap: theme.spacePx(3),
        textAlign: 'center',
      }}
    >
      <button
        type="button"
        onClick={signIn}
        disabled={status === 'loading'}
        style={{
          padding: `${theme.spacePx(2)} ${theme.spacePx(4)}`,
          borderRadius: theme.radius('pill'),
          border: 'none',
          backgroundColor: theme.tokens.color.brand.primary,
          color: theme.tokens.color.text.inverse,
          fontSize: theme.fontSizePx('md'),
          fontWeight: theme.tokens.typography.weights.medium,
          cursor: status === 'loading' ? 'progress' : 'pointer',
          transition: `opacity ${theme.tokens.motion.duration.fast}ms ${theme.tokens.motion.easing}`,
          opacity: status === 'loading' ? 0.7 : 1,
        }}
      >
        Continue with Google
      </button>
      {error ? (
        <span
          style={{
            color: theme.tokens.color.intent.critical,
            fontSize: theme.fontSizePx('sm'),
          }}
        >
          {error}
        </span>
      ) : null}
    </div>
  );
};
