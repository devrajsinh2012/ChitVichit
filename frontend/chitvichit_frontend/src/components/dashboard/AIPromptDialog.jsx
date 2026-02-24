import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Wand2, Sparkles, Loader2, Lightbulb } from 'lucide-react'

const AIPromptDialog = ({ onGenerate, onClose, currentDataset }) => {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)

  const examplePrompts = [
    "Create a sales dashboard showing revenue trends, top products, and regional performance",
    "Build a marketing dashboard with campaign performance, conversion rates, and traffic sources",
    "Make a financial overview with revenue, expenses, and profit margins over time",
    "Design an operations dashboard showing key metrics, performance by department, and data tables",
    "Create a customer analytics dashboard with demographics, segments, and behavior patterns"
  ]

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    setLoading(true)
    try {
      await onGenerate(prompt)
    } catch (error) {
      console.error('Error generating dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExampleClick = (examplePrompt) => {
    setPrompt(examplePrompt)
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Wand2 className="h-5 w-5 text-purple-600" />
            <span>AI Dashboard Generator</span>
          </DialogTitle>
          <DialogDescription>
            Describe what kind of dashboard you want to create, and AI will build it for you
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Current Dataset Info */}
          {currentDataset && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Current Dataset</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{currentDataset.name}</p>
                  <p className="text-sm text-gray-600">
                    {currentDataset.shape[0]} rows × {currentDataset.shape[1]} columns
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {currentDataset.columns.slice(0, 6).map((column) => (
                      <Badge key={column} variant="outline" className="text-xs">
                        {column}
                      </Badge>
                    ))}
                    {currentDataset.columns.length > 6 && (
                      <Badge variant="outline" className="text-xs">
                        +{currentDataset.columns.length - 6} more
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Prompt Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Describe your dashboard</label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Create a sales dashboard showing revenue trends, top products by sales, and regional performance with interactive filters..."
              rows={4}
              className="resize-none"
            />
            <p className="text-xs text-gray-600">
              Be specific about what metrics, charts, and insights you want to see
            </p>
          </div>

          {/* Example Prompts */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium">Example Prompts</span>
            </div>
            <div className="space-y-2">
              {examplePrompts.map((example, index) => (
                <Card 
                  key={index}
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => handleExampleClick(example)}
                >
                  <CardContent className="p-3">
                    <p className="text-sm text-gray-700">{example}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* AI Tips */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start space-x-2">
                <Sparkles className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-blue-900">AI Tips for Better Results</p>
                  <ul className="text-xs text-blue-800 space-y-1">
                    <li>• Mention specific chart types (bar chart, line chart, pie chart, etc.)</li>
                    <li>• Include the metrics you want to track (sales, revenue, count, etc.)</li>
                    <li>• Specify groupings or categories (by region, by product, over time)</li>
                    <li>• Request filters or interactive elements if needed</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleGenerate}
              disabled={!prompt.trim() || loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Generate Dashboard
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default AIPromptDialog

