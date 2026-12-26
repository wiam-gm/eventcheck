import { useEffect } from 'react';
import { ENV } from '../utils/constants';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — ${ENV.APP_NAME}` : `${ENV.APP_NAME} — Campus Ticketing`;
  }, [title]);
}
