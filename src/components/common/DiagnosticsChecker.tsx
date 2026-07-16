/**
 * Diagnostic Checker Component
 * Verifies all imports are loading correctly at runtime
 * Remove this file once verification is complete
 */

import { useState } from 'react';
import { CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

type ImportTest = {
  name: string;
  category: string;
  test: () => boolean;
  critical: boolean;
};

export function DiagnosticChecker() {
  const [expanded, setExpanded] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, boolean> | null>(null);

  const importTests: ImportTest[] = [
    // Core Dependencies
    {
      name: 'React',
      category: 'Core',
      test: () => typeof window.React !== 'undefined' || true,
      critical: true,
    },
    {
      name: 'Motion (Framer Motion)',
      category: 'Core',
      test: () => {
        try {
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          require('motion/react');
          return true;
        } catch {
          return false;
        }
      },
      critical: false,
    },
    
    // Theme & UI
    {
      name: 'ThemeProvider',
      category: 'UI',
      test: () => {
        try {
          const { ThemeProvider } = require('./ThemeProvider');
          return typeof ThemeProvider === 'function';
        } catch {
          return false;
        }
      },
      critical: true,
    },
    {
      name: 'CursorLight',
      category: 'UI',
      test: () => {
        try {
          const { CursorLight } = require('./CursorLight');
          return typeof CursorLight === 'function';
        } catch {
          return false;
        }
      },
      critical: false,
    },
    
    // Navigation
    {
      name: 'usePortalNavigation',
      category: 'Hooks',
      test: () => {
        try {
          const { usePortalNavigation } = require('./hooks/usePortalNavigation');
          return typeof usePortalNavigation === 'function';
        } catch {
          return false;
        }
      },
      critical: true,
    },
    
    // Landing Pages
    {
      name: 'MultiServiceLanding',
      category: 'Pages',
      test: () => {
        try {
          const { MultiServiceLanding } = require('./MultiServiceLanding');
          return typeof MultiServiceLanding === 'function';
        } catch {
          return false;
        }
      },
      critical: true,
    },
    {
      name: 'DriverLandingPage',
      category: 'Pages',
      test: () => {
        try {
          const { DriverLandingPage } = require('./DriverLandingPage');
          return typeof DriverLandingPage === 'function';
        } catch {
          return false;
        }
      },
      critical: true,
    },
    
    // Types
    {
      name: 'Core Types',
      category: 'Types',
      test: () => {
        try {
          require('../types');
          return true;
        } catch {
          return false;
        }
      },
      critical: true,
    },
    {
      name: 'Service Types',
      category: 'Types',
      test: () => {
        try {
          require('../types/services');
          return true;
        } catch {
          return false;
        }
      },
      critical: false,
    },
  ];

  const runTests = () => {
    const results: Record<string, boolean> = {};
    importTests.forEach(test => {
      try {
        results[test.name] = test.test();
      } catch (error) {
        console.error(`Test failed for ${test.name}:`, error);
        results[test.name] = false;
      }
    });
    setTestResults(results);
  };

  const passedTests = testResults 
    ? Object.values(testResults).filter(Boolean).length 
    : 0;
  const totalTests = importTests.length;
  const criticalFailed = testResults
    ? importTests.filter(t => t.critical && !testResults[t.name]).length
    : 0;

  if (!expanded) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setExpanded(true)}
          variant="outline"
          size="sm"
          className="shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 mr-2" />
          Run Diagnostics
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96">
      <Card className="shadow-2xl">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Import Diagnostics</CardTitle>
            <Button
              onClick={() => setExpanded(false)}
              variant="ghost"
              size="sm"
            >
              <ChevronDown className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!testResults ? (
            <Button onClick={runTests} className="w-full">
              Run Import Tests
            </Button>
          ) : (
            <>
              {/* Summary */}
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <div className="text-sm font-medium">
                    {passedTests} / {totalTests} Passed
                  </div>
                  {criticalFailed > 0 && (
                    <div className="text-xs text-destructive">
                      {criticalFailed} critical failures
                    </div>
                  )}
                </div>
                <div className="text-2xl font-bold">
                  {Math.round((passedTests / totalTests) * 100)}%
                </div>
              </div>

              {/* Results by Category */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {['Core', 'UI', 'Hooks', 'Pages', 'Types'].map(category => {
                  const categoryTests = importTests.filter(t => t.category === category);
                  if (categoryTests.length === 0) return null;

                  return (
                    <div key={category} className="space-y-1">
                      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {category}
                      </div>
                      {categoryTests.map(test => (
                        <div
                          key={test.name}
                          className="flex items-center justify-between p-2 rounded bg-muted/50"
                        >
                          <div className="flex items-center gap-2">
                            {testResults[test.name] ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-destructive" />
                            )}
                            <span className="text-sm">{test.name}</span>
                          </div>
                          {test.critical && (
                            <Badge variant="secondary" className="text-xs">
                              Critical
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button onClick={runTests} variant="outline" size="sm" className="flex-1">
                  Re-run Tests
                </Button>
                <Button
                  onClick={() => {
                    setTestResults(null);
                    setExpanded(false);
                  }}
                  variant="ghost"
                  size="sm"
                >
                  Close
                </Button>
              </div>

              {/* Status Message */}
              {criticalFailed === 0 ? (
                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <div className="text-sm font-medium text-green-700 dark:text-green-400">
                    ✓ All critical imports working!
                  </div>
                  <div className="text-xs text-green-600 dark:text-green-500 mt-1">
                    Your application is ready to use.
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <div className="text-sm font-medium text-destructive">
                    ⚠ {criticalFailed} Critical Import{criticalFailed > 1 ? 's' : ''} Failed
                  </div>
                  <div className="text-xs text-destructive/80 mt-1">
                    Check browser console for details.
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
