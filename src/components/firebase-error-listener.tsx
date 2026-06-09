'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * A global listener that catches FirestorePermissionErrors emitted by repositories
 * and hooks, and re-throws them to be caught by the Next.js development overlay.
 */
export function FirebaseErrorListener() {
  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      // Log the context for the agent to see in logs
      console.error('CRITICAL SECURITY RULE FAILURE:', JSON.stringify(error.context, null, 2));
      
      // Throw the error so the Next.js/React error boundary or development overlay catches it
      // This provides the rich contextual error required for agentive fixing loops.
      throw error;
    };

    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, []);

  return null;
}
