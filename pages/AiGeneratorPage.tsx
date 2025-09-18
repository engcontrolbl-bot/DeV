import React, { useState, useRef, useEffect } from 'react';
import { generateContentStream } from '../services/geminiService';
import { Sparkles, Loader2, AlertTriangle, User, Bot, Send } from 'lucide-react';

interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

const AiGeneratorPage: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || isLoading) return;
        
        const userMessage: ChatMessage = { role: 'user', content: prompt };
        setChatHistory(prev => [...prev, userMessage]);
        setPrompt('');
        
        // Reset textarea height
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }

        setIsLoading(true);
        setError(null);

        try {
            const stream = await generateContentStream(userMessage.content);
            
            // Add an empty model message placeholder
            setChatHistory(prev => [...prev, { role: 'model', content: '' }]);

            for await (const chunk of stream) {
                // Update the last message (the model's) with the new chunk
                setChatHistory(prev => {
                    const newHistory = [...prev];
                    const lastMessage = newHistory[newHistory.length - 1];
                    if (lastMessage.role === 'model') {
                        lastMessage.content += chunk.text;
                    }
                    return newHistory;
                });
            }

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(errorMessage);
            setChatHistory(prev => {
                const newHistory = [...prev];
                const lastMessage = newHistory[newHistory.length - 1];
                 if (lastMessage.role === 'model' && lastMessage.content === '') {
                    // If the model message is empty (error happened before first chunk)
                    lastMessage.content = `Sorry, I encountered an error: ${errorMessage}`;
                 } else {
                    // Add a new error message if model already started responding
                    newHistory.push({ role: 'model', content: `Sorry, I encountered an error: ${errorMessage}` });
                 }
                 return newHistory;
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setPrompt(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
    }

    return (
        <div className="py-8 h-[calc(100vh-8rem)] flex flex-col max-w-3xl mx-auto">
            <div className="text-center mb-4 flex-shrink-0">
                <Sparkles className="mx-auto h-10 w-10 text-yellow-400" />
                <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-2">AI Assistant</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Ask me anything!</p>
            </div>
            
            <div ref={chatContainerRef} className="flex-grow overflow-y-auto space-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl shadow-inner mb-4">
                {chatHistory.length === 0 && !isLoading && (
                     <div className="text-center text-gray-500 dark:text-gray-400 pt-10 h-full flex flex-col justify-center items-center">
                        <Bot size={48} className="mx-auto" />
                        <p className="mt-4">Start the conversation by sending a message.</p>
                    </div>
                )}
                {chatHistory.map((msg, index) => (
                    <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && <div className="p-2 bg-primary-500 rounded-full h-fit flex-shrink-0"><Bot className="text-white" size={20}/></div>}
                        <div className={`max-w-md p-3 rounded-lg ${msg.role === 'user' ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-700'}`}>
                           <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
                        </div>
                         {msg.role === 'user' && <div className="p-2 bg-gray-200 dark:bg-gray-600 rounded-full h-fit flex-shrink-0"><User size={20}/></div>}
                    </div>
                ))}
                 {isLoading && chatHistory.some(m => m.role === 'user') && chatHistory[chatHistory.length - 1].role !== 'model' && (
                     <div className="flex gap-3 justify-start">
                        <div className="p-2 bg-primary-500 rounded-full h-fit flex-shrink-0"><Bot className="text-white" size={20}/></div>
                        <div className="max-w-md p-3 rounded-lg bg-white dark:bg-gray-700">
                           <Loader2 className="animate-spin" />
                        </div>
                    </div>
                )}
            </div>

            <div className="flex-shrink-0">
                {error && (
                    <div className="mb-2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2" role="alert">
                        <AlertTriangle />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                    <textarea
                        ref={textareaRef}
                        value={prompt}
                        onChange={handleTextareaInput}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e as any); } }}
                        placeholder="Ask me anything..."
                        className="flex-grow p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 resize-none overflow-y-auto"
                        rows={1}
                        style={{maxHeight: '150px'}}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !prompt.trim()}
                        className="p-3 bg-primary-500 text-white rounded-lg font-semibold hover:bg-primary-600 disabled:bg-primary-300 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                    >
                        {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AiGeneratorPage;