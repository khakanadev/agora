import type { AnchorHTMLAttributes, Ref } from 'react'
import { Link } from 'react-router'

type RouterLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { ref?: Ref<HTMLAnchorElement> }

export function RouterLink({ href = '', ...props }: RouterLinkProps) {
  const isExternal = /^[a-z][a-z\d+.-]*:/i.test(href) || props.target === '_blank'
  if (isExternal) return <a href={href} {...props} />
  return <Link to={href} {...props} />
}
