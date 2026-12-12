import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import Spinner from './Spinner.jsx';

/**
 * variant: primary | secondary | ghost | dark | accent | danger
 * size: sm | md | lg
 * Pass `to` for a router link or `href` for an external link.
 */
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', to, href, loading = false, block = false, icon: Icon, iconRight: IconRight, className = '', children, disabled, ...rest },
  ref
) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, block && 'btn--block', loading && 'is-loading', className]
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      {loading ? <Spinner size={16} /> : Icon && <Icon size={size === 'sm' ? 15 : 18} aria-hidden="true" />}
      {children && <span>{children}</span>}
      {IconRight && !loading && <IconRight size={size === 'sm' ? 15 : 18} aria-hidden="true" />}
    </>
  );

  if (to) return <Link ref={ref} to={to} className={classes} {...rest}>{content}</Link>;
  if (href) return <a ref={ref} href={href} className={classes} {...rest}>{content}</a>;
  return (
    <button ref={ref} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
});

export default Button;
