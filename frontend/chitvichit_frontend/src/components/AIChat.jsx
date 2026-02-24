import { useState, useRef, useEffect } from 'react'
import Plot from 'react-plotly.js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { MessageSquare, Send, Bot, User, Sparkles, BarChart3 } from 'lucide-react'

const AIChat = ({ currentDataset, datasets }) => {
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedDataset, setSelectedDataset] = useState(currentDataset)
  const messagesEndRef = useRef(null)
  const { toast } = useToast()

  useEffect(() => {
    if (currentDataset) {
      setSelectedDataset(currentDataset)
    }
  }, [currentDataset])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const sendMessage = async () => {
    if (!inputValue.trim() || !selectedDataset) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setLoading(true)

    try {
      // First, try to parse the natural language query
      const response = await fetch('/api/ai/natural-language-query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: inputValue,
          dataset_id: selectedDataset.id
        }),
      })

      if (response.ok) {
        const data = await response.json()
        
        // Create a bot response with the interpretation
        const interpretationMessage = {
          id: Date.now() + 1,
          type: 'bot',
          content: `I understand you want to create a ${data.config.chart_type} chart. Let me generate that for you...`,
          timestamp: new Date(),
          interpretation: data.interpretation
        }
        
        setMessages(prev => [...prev, interpretationMessage])

        // Now create the actual chart
        const chartResponse = await fetch('/api/viz/chart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dataset_id: selectedDataset.id,
            ...data.config
          }),
        })

        if (chartResponse.ok) {
          const chartData = await chartResponse.json()
          
          const chartMessage = {
            id: Date.now() + 2,
            type: 'bot',
            content: 'Here\'s your visualization:',
            timestamp: new Date(),
            chart: chartData.chart,
            config: data.config
          }
          
          setMessages(prev => [...prev, chartMessage])
        } else {
          throw new Error('Failed to create chart')
        }
      } else {
        throw new Error('Failed to parse query')
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 3,
        type: 'bot',
        content: `I'm sorry, I couldn't understand your request. Please try being more specific about what kind of chart you want and which columns to use. For example: "Show me a bar chart of sales by region" or "Create a scatter plot of price vs quantity".`,
        timestamp: new Date(),
        error: true
      }
      
      setMessages(prev => [...prev, errorMessage])
      
      toast({
        title: "Query Processing Failed",
        description: "Please try rephrasing your request",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const exampleQueries = [
    "Show me a bar chart of sales by region",
    "Create a scatter plot of price vs quantity",
    "Display a pie chart of category distribution",
    "Make a line chart showing trends over time",
    "Show me a histogram of age distribution"
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Chat</h1>
        <p className="text-gray-600">
          Ask AI to create visualizations using natural language
        </p>
      </div>

      {/* Dataset Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Dataset</CardTitle>
          <CardDescription>
            Choose which dataset you want to analyze
          </CardDescription>
        </CardHeader>
        <CardContent>
          {datasets.length > 0 ? (
            <div className="space-y-3">
              <Select
                value={selectedDataset?.id?.toString() || ''}
                onValueChange={(value) => {
                  const dataset = datasets.find(d => d.id.toString() === value)
                  setSelectedDataset(dataset)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a dataset" />
                </SelectTrigger>
                <SelectContent>
                  {datasets.map((dataset) => (
                    <SelectItem key={dataset.id} value={dataset.id.toString()}>
                      {dataset.name} ({dataset.shape[0]} rows × {dataset.shape[1]} columns)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {selectedDataset && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Available columns:</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedDataset.columns.map((column) => (
                      <Badge key={column} variant="outline" className="text-xs">
                        {column}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-600">No datasets available. Please upload a dataset first.</p>
              <Button variant="outline" className="mt-2" onClick={() => window.location.href = '/upload'}>
                Upload Dataset
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedDataset && (
        <>
          {/* Chat Interface */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <Card className="h-[600px] flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5" />
                    <span>Chat with AI</span>
                  </CardTitle>
                  <CardDescription>
                    Ask questions about your data in natural language
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                    {messages.length === 0 && (
                      <div className="text-center py-8">
                        <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">
                          Start a conversation! Ask me to create charts and visualizations.
                        </p>
                      </div>
                    )}
                    
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            message.type === 'user'
                              ? 'bg-blue-600 text-white'
                              : message.error
                              ? 'bg-red-50 border border-red-200'
                              : 'bg-gray-100'
                          }`}
                        >
                          <div className="flex items-start space-x-2">
                            {message.type === 'bot' && (
                              <Bot className={`h-4 w-4 mt-0.5 ${message.error ? 'text-red-600' : 'text-gray-600'}`} />
                            )}
                            {message.type === 'user' && (
                              <User className="h-4 w-4 mt-0.5 text-white" />
                            )}
                            <div className="flex-1">
                              <p className={`text-sm ${message.error ? 'text-red-800' : ''}`}>
                                {message.content}
                              </p>
                              
                              {message.interpretation && (
                                <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                                  <p><strong>Detected:</strong> {message.interpretation.detected_chart_type}</p>
                                  {message.interpretation.suggested_x && (
                                    <p><strong>X-axis:</strong> {message.interpretation.suggested_x}</p>
                                  )}
                                  {message.interpretation.suggested_y && (
                                    <p><strong>Y-axis:</strong> {message.interpretation.suggested_y}</p>
                                  )}
                                </div>
                              )}
                              
                              {message.chart && (
                                <div className="mt-3">
                                  <Plot
                                    data={message.chart.data}
                                    layout={{
                                      ...message.chart.layout,
                                      autosize: true,
                                      width: undefined,
                                      height: 300,
                                    }}
                                    config={{
                                      responsive: true,
                                      displayModeBar: true,
                                      displaylogo: false,
                                    }}
                                    style={{ width: '100%' }}
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    
                    {loading && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 rounded-lg p-3">
                          <div className="flex items-center space-x-2">
                            <Bot className="h-4 w-4 text-gray-600" />
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </div>
                  
                  {/* Input */}
                  <div className="flex space-x-2">
                    <Input
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me to create a chart... (e.g., 'Show me a bar chart of sales by region')"
                      disabled={loading}
                      className="flex-1"
                    />
                    <Button
                      onClick={sendMessage}
                      disabled={loading || !inputValue.trim()}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Example Queries */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Sparkles className="h-5 w-5 text-purple-600" />
                    <span>Example Queries</span>
                  </CardTitle>
                  <CardDescription>
                    Try these example questions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {exampleQueries.map((query, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="w-full text-left justify-start h-auto p-3"
                      onClick={() => setInputValue(query)}
                    >
                      <div className="text-xs">{query}</div>
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default AIChat

