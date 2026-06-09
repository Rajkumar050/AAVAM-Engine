
"use client";

import { useState } from "react";
import { Cpu, Terminal, Copy, Check, FileCode, Play } from "lucide-react";
import { generateFirestoreRepositoryAndInterface, type GenerateFirestoreRepositoryAndInterfaceOutput } from "@/ai/flows/generate-firestore-repository-and-interface";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

export default function ArchitectPage() {
  const [schema, setSchema] = useState(
    JSON.stringify(
      {
        users: {
          name: "string",
          email: "string",
          role: "string",
          createdAt: "Timestamp",
        },
        products: {
          title: "string",
          price: "number",
          stock: "number",
          category: "DocumentReference",
        },
      },
      null,
      2
    )
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateFirestoreRepositoryAndInterfaceOutput | null>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    try {
      setLoading(true);
      const parsedSchema = JSON.parse(schema);
      const output = await generateFirestoreRepositoryAndInterface({
        firestoreSchema: parsedSchema,
      });
      setResult(output);
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Please ensure your JSON schema is valid.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Code copied to clipboard",
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-accent/20 rounded-xl">
          <Cpu className="w-8 h-8 text-accent" />
        </div>
        <div>
          <h1 className="text-3xl font-headline font-bold">AI Architecture Architect</h1>
          <p className="text-muted-foreground">Automatically generate type-safe repositories and interfaces for your Firebase backend.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-primary/20 bg-card/50">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Terminal className="w-5 h-5 text-primary" />
              Define Schema
            </CardTitle>
            <CardDescription>Input your Firestore collections and field types in JSON format.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Textarea
                className="font-code text-sm h-[400px] bg-secondary/30 resize-none focus:ring-accent"
                value={schema}
                onChange={(e) => setSchema(e.target.value)}
              />
            </div>
            <Button 
              className="w-full bg-primary hover:bg-primary/80 h-12 text-lg font-headline" 
              onClick={handleGenerate}
              disabled={loading}
            >
              {loading ? "Architecting..." : (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  Generate Architecture
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border bg-card/50 flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <FileCode className="w-5 h-5 text-accent" />
              Generated Artifacts
            </CardTitle>
            <CardDescription>Ready-to-use TypeScript interfaces and repository classes.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-4 border-2 border-dashed border-border rounded-lg">
                <Cpu className="w-12 h-12 text-muted-foreground opacity-20" />
                <p className="text-muted-foreground">Architect a schema to view the generated backend code.</p>
              </div>
            ) : (
              <Tabs defaultValue="interfaces" className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-secondary">
                  <TabsTrigger value="interfaces">Interfaces</TabsTrigger>
                  <TabsTrigger value="repositories">Repositories</TabsTrigger>
                  <TabsTrigger value="explanation">Guide</TabsTrigger>
                </TabsList>
                <TabsContent value="interfaces" className="mt-4">
                  <div className="relative">
                    <pre className="p-4 bg-secondary/50 rounded-lg font-code text-xs overflow-auto h-[400px]">
                      {result.interfaces}
                    </pre>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute top-2 right-2 hover:bg-accent/20"
                      onClick={() => copyToClipboard(result.interfaces)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </TabsContent>
                <TabsContent value="repositories" className="mt-4">
                  <div className="relative">
                    <pre className="p-4 bg-secondary/50 rounded-lg font-code text-xs overflow-auto h-[400px]">
                      {result.repositories}
                    </pre>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute top-2 right-2 hover:bg-accent/20"
                      onClick={() => copyToClipboard(result.repositories)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </TabsContent>
                <TabsContent value="explanation" className="mt-4">
                  <div className="p-4 bg-secondary/50 rounded-lg text-sm leading-relaxed text-muted-foreground h-[400px] overflow-auto">
                    {result.explanation}
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
