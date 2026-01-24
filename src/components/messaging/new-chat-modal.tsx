"use client";

import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { messagesApi, Instructor } from "@/lib/api/messages";
import { useToast } from "@/hooks/use-toast";

interface NewChatModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelectInstructor: (instructorId: string) => void;
}

export function NewChatModal({ open, onOpenChange, onSelectInstructor }: NewChatModalProps) {
    const [instructors, setInstructors] = useState<Instructor[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const { toast } = useToast();

    useEffect(() => {
        if (open) {
            fetchInstructors();
        }
    }, [open]);

    const fetchInstructors = async () => {
        setLoading(true);
        try {
            const res = await messagesApi.getAvailableInstructors();
            setInstructors(res.data.data.instructors);
        } catch (error) {
            console.error("Failed to fetch instructors:", error);
            toast({
                title: "Error",
                description: "Failed to load available instructors",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const filteredInstructors = instructors.filter((instructor) =>
        instructor.fullName.toLowerCase().includes(search.toLowerCase()) ||
        instructor.courseTitle.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>New Message</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-4">
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search instructor or course..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8"
                        />
                    </div>
                    <div className="h-[300px] w-full rounded-md border p-4 overflow-y-auto">
                        {loading ? (
                            <div className="flex h-full items-center justify-center">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : filteredInstructors.length > 0 ? (
                            <div className="flex flex-col gap-2">
                                {filteredInstructors.map((instructor) => (
                                    <Button
                                        key={instructor.id}
                                        variant="ghost"
                                        className="h-auto w-full flex-col items-start gap-1 p-3 hover:bg-muted"
                                        onClick={() => {
                                            onSelectInstructor(instructor.id);
                                            onOpenChange(false);
                                        }}
                                    >
                                        <div className="flex w-full items-center gap-3">
                                            <Avatar>
                                                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${instructor.fullName}`} />
                                                <AvatarFallback>{instructor.fullName[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col items-start text-left">
                                                <span className="font-semibold">{instructor.fullName}</span>
                                                <span className="text-xs text-muted-foreground line-clamp-1">
                                                    {instructor.courseTitle}
                                                </span>
                                            </div>
                                        </div>
                                    </Button>
                                ))}
                            </div>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                                <p>No instructors found.</p>
                                <p className="text-xs mt-1">
                                    You can only message instructors of courses you are enrolled in.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
