"use client";

import { useState, KeyboardEvent, useEffect, useRef } from "react";
import { Send, Loader2, Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface InputBarProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function InputBar({ onSend, disabled, isLoading }: InputBarProps) {
  const [message, setMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const { toast } = useToast();

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      // @ts-ignore - Web Speech API
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        console.log("Speech Recognition API not available");
        setIsSpeechSupported(false);
        return;
      }

      console.log("Speech Recognition initialized");
      setIsSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "fr-FR"; // Français par défaut, change selon besoin

      recognition.onresult = (event) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setMessage((prev) => prev + finalTranscript);
        }
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        toast({
          variant: "destructive",
          title: "Erreur de dictée",
          description: "Impossible d'accéder au microphone. Vérifiez les permissions.",
        });
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [toast]);

  const toggleListening = () => {
    if (!recognitionRef.current || !isSpeechSupported) {
      toast({
        variant: "destructive",
        title: "Non supporté",
        description: "La dictée vocale n'est pas supportée par votre navigateur. Utilisez Chrome ou Edge.",
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      toast({
        title: "Dictée activée",
        description: "Parlez maintenant...",
      });
    }
  };

  const handleSend = () => {
    if (!message.trim() || disabled || isLoading) return;

    // Stop listening if active
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    onSend(message);
    setMessage("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Enter (without Shift)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t-2 bg-background p-5 shadow-lg" data-testid="input-bar">
      <div className="flex gap-3">
        <div className="flex-1 flex gap-2">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Send a message to the agent..."
            disabled={disabled || isLoading}
            className="resize-none border-2 focus:border-primary/50 text-base p-4"
            rows={3}
          />

          {/* Microphone Button */}
          <Button
            onClick={toggleListening}
            disabled={disabled || isLoading || !isSpeechSupported}
            variant={isListening ? "destructive" : "outline"}
            size="lg"
            className="h-auto px-4 min-w-[60px] relative"
            title={
              !isSpeechSupported
                ? "Dictée non supportée (utilisez Chrome/Edge)"
                : isListening
                ? "Arrêter la dictée"
                : "Activer la dictée vocale"
            }
          >
            {isListening ? (
              <MicOff className="h-6 w-6 animate-pulse" />
            ) : (
              <Mic className="h-6 w-6" />
            )}
            {!isSpeechSupported && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-background" />
            )}
          </Button>
        </div>

        {/* Send Button - Plus grand */}
        <Button
          onClick={handleSend}
          disabled={!message.trim() || disabled || isLoading}
          size="lg"
          className="h-auto px-10 min-w-[120px] text-base font-semibold"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-7 w-7 animate-spin mr-2" />
              Envoi...
            </>
          ) : (
            <>
              <Send className="h-7 w-7 mr-2" />
              Envoyer
            </>
          )}
        </Button>
      </div>

      <div className="flex items-center justify-between mt-3">
        <p className="text-sm text-muted-foreground font-medium">
          <kbd className="px-2 py-1 rounded bg-muted border font-mono text-xs">Enter</kbd> pour envoyer,{" "}
          <kbd className="px-2 py-1 rounded bg-muted border font-mono text-xs">Shift+Enter</kbd> nouvelle ligne
        </p>
        {isListening && (
          <div className="flex items-center gap-2 text-sm text-[var(--regulatory-primary)] font-medium animate-pulse">
            <div className="w-2 h-2 rounded-full bg-[var(--regulatory-primary)]" />
            Écoute en cours...
          </div>
        )}
      </div>
    </div>
  );
}
