"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

export default function AdminContentPage() {
  const { toast } = useToast()
  const [content, setContent] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/v1/content", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => {
        setContent(Array.isArray(data) ? data : [])
        setLoading(false)
      })
  }, [])

  const handleSave = async (key: string, value: any) => {
    const res = await fetch("/api/v1/content", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify({ key, value })
    })

    if (res.ok) {
      toast({ title: "Content Saved", description: `Updated ${key} successfully.` })
    }
  }

  if (loading) return <div className="p-8 text-center">Loading CMS...</div>

  return (
    <div className="min-h-screen bg-muted/30">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Site Content Editor</h1>
        
        <div className="space-y-6">
          {content.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <CardTitle className="text-sm font-mono text-muted-foreground uppercase">
                  Key: {item.key}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {typeof item.value === 'string' ? (
                  <Textarea 
                    defaultValue={item.value} 
                    onChange={(e) => {
                      const newContent = [...content]
                      const idx = newContent.findIndex(i => i.id === item.id)
                      newContent[idx].value = e.target.value
                      setContent(newContent)
                    }}
                  />
                ) : (
                  <div className="text-xs text-muted-foreground bg-black p-2 rounded">
                    JSON Object (Advanced Editing)
                  </div>
                )}
                <Button onClick={() => handleSave(item.key, item.value)}>
                  Update Content
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}