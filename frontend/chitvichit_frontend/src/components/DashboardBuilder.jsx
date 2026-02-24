import { useState, useEffect } from 'react'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Save, Play, Wand2, Layout, Plus } from 'lucide-react'
import ComponentLibrary from './dashboard/ComponentLibrary'
import DashboardCanvas from './dashboard/DashboardCanvas'
import DashboardPreview from './dashboard/DashboardPreview'
import TemplateSelector from './dashboard/TemplateSelector'
import AIPromptDialog from './dashboard/AIPromptDialog'

const DashboardBuilder = ({ currentDataset, datasets, setCurrentDataset }) => {
  const [dashboardConfig, setDashboardConfig] = useState({
    name: 'New Dashboard',
    description: '',
    dataset_id: currentDataset?.id || null,
    layout: {
      grid_cols: 12,
      grid_rows: 8,
      components: []
    },
    filters: []
  })
  
  const [componentTypes, setComponentTypes] = useState([])
  const [templates, setTemplates] = useState([])
  const [selectedComponent, setSelectedComponent] = useState(null)
  const [previewMode, setPreviewMode] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [showAIPrompt, setShowAIPrompt] = useState(false)
  const [savedDashboards, setSavedDashboards] = useState([])
  const { toast } = useToast()

  useEffect(() => {
    fetchComponentTypes()
    fetchTemplates()
    fetchSavedDashboards()
  }, [])

  useEffect(() => {
    if (currentDataset) {
      setDashboardConfig(prev => ({
        ...prev,
        dataset_id: currentDataset.id
      }))
    }
  }, [currentDataset])

  const fetchComponentTypes = async () => {
    try {
      const response = await fetch('/api/dashboard/components/types')
      if (response.ok) {
        const data = await response.json()
        setComponentTypes(data)
      }
    } catch (error) {
      console.error('Error fetching component types:', error)
    }
  }

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/dashboard/templates')
      if (response.ok) {
        const data = await response.json()
        setTemplates(data)
      }
    } catch (error) {
      console.error('Error fetching templates:', error)
    }
  }

  const fetchSavedDashboards = async () => {
    try {
      const response = await fetch('/api/dashboard/')
      if (response.ok) {
        const data = await response.json()
        setSavedDashboards(data)
      }
    } catch (error) {
      console.error('Error fetching dashboards:', error)
    }
  }

  const addComponent = (componentType, position = null) => {
    const newComponent = {
      id: `component_${Date.now()}`,
      type: componentType.type,
      position: position || {
        x: 0,
        y: Math.max(...dashboardConfig.layout.components.map(c => c.position.y + c.position.h), 0),
        w: 4,
        h: 3
      },
      config: {
        title: componentType.name,
        ...getDefaultConfig(componentType.type)
      }
    }

    setDashboardConfig(prev => ({
      ...prev,
      layout: {
        ...prev.layout,
        components: [...prev.layout.components, newComponent]
      }
    }))

    setSelectedComponent(newComponent)
  }

  const getDefaultConfig = (componentType) => {
    const defaults = {
      metric_card: {
        metric_column: currentDataset?.columns[0] || '',
        aggregation: 'sum',
        format: 'number'
      },
      line_chart: {
        x_column: currentDataset?.columns[0] || '',
        y_column: currentDataset?.columns[1] || '',
        color_column: ''
      },
      bar_chart: {
        x_column: currentDataset?.columns[0] || '',
        y_column: currentDataset?.columns[1] || '',
        color_column: ''
      },
      pie_chart: {
        x_column: currentDataset?.columns[0] || ''
      },
      data_table: {
        columns: currentDataset?.columns.slice(0, 5) || [],
        limit: 100
      }
    }
    return defaults[componentType] || {}
  }

  const updateComponent = (componentId, updates) => {
    setDashboardConfig(prev => ({
      ...prev,
      layout: {
        ...prev.layout,
        components: prev.layout.components.map(comp =>
          comp.id === componentId ? { ...comp, ...updates } : comp
        )
      }
    }))
  }

  const removeComponent = (componentId) => {
    setDashboardConfig(prev => ({
      ...prev,
      layout: {
        ...prev.layout,
        components: prev.layout.components.filter(comp => comp.id !== componentId)
      }
    }))
    setSelectedComponent(null)
  }

  const saveDashboard = async () => {
    if (!currentDataset) {
      toast({
        title: "No Dataset Selected",
        description: "Please select a dataset before saving",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch('/api/dashboard/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dashboardConfig),
      })

      if (response.ok) {
        const savedDashboard = await response.json()
        toast({
          title: "Dashboard Saved",
          description: `"${savedDashboard.name}" has been saved successfully`,
        })
        fetchSavedDashboards()
      } else {
        throw new Error('Failed to save dashboard')
      }
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save dashboard",
        variant: "destructive",
      })
    }
  }

  const loadTemplate = (template) => {
    setDashboardConfig(prev => ({
      ...prev,
      name: `${template.name} - Copy`,
      description: template.description,
      layout: template.layout,
      filters: template.filters || []
    }))
    setShowTemplates(false)
    toast({
      title: "Template Loaded",
      description: `"${template.name}" template has been applied`,
    })
  }

  const generateFromAI = async (prompt) => {
    if (!currentDataset) {
      toast({
        title: "No Dataset Selected",
        description: "Please select a dataset before generating",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch('/api/ai-dashboard/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt,
          dataset_id: currentDataset.id
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setDashboardConfig(prev => ({
          ...prev,
          name: data.dashboard.name,
          description: data.dashboard.description,
          layout: data.dashboard.layout,
          filters: data.dashboard.filters
        }))
        
        setShowAIPrompt(false)
        toast({
          title: "AI Dashboard Generated",
          description: `Generated ${data.generation_info.components_generated} components`,
        })
      } else {
        throw new Error('Failed to generate dashboard')
      }
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to generate dashboard from AI",
        variant: "destructive",
      })
    }
  }

  if (!currentDataset) {
    return (
      <div className="text-center py-12">
        <Layout className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Dataset Selected</h2>
        <p className="text-gray-600 mb-6">
          Please select a dataset to start building dashboards
        </p>
        <div className="space-y-2">
          <p className="text-sm text-gray-500">Available datasets:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {datasets.map((dataset) => (
              <Button
                key={dataset.id}
                variant="outline"
                onClick={() => setCurrentDataset(dataset)}
              >
                {dataset.name}
              </Button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (previewMode) {
    return (
      <DashboardPreview
        dashboardConfig={dashboardConfig}
        currentDataset={currentDataset}
        onExitPreview={() => setPreviewMode(false)}
      />
    )
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard Builder</h1>
            <p className="text-gray-600">
              Create interactive dashboards with drag-and-drop components
            </p>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => setShowTemplates(true)}
            >
              <Layout className="h-4 w-4 mr-2" />
              Templates
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowAIPrompt(true)}
            >
              <Wand2 className="h-4 w-4 mr-2" />
              AI Generate
            </Button>
            <Button
              variant="outline"
              onClick={() => setPreviewMode(true)}
              disabled={dashboardConfig.layout.components.length === 0}
            >
              <Play className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button onClick={saveDashboard}>
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </div>
        </div>

        {/* Dashboard Info */}
        <Card>
          <CardHeader>
            <CardTitle>Dashboard Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dashboard-name">Dashboard Name</Label>
                <Input
                  id="dashboard-name"
                  value={dashboardConfig.name}
                  onChange={(e) => setDashboardConfig(prev => ({
                    ...prev,
                    name: e.target.value
                  }))}
                />
              </div>
              <div>
                <Label htmlFor="dataset">Dataset</Label>
                <Select
                  value={currentDataset.id.toString()}
                  onValueChange={(value) => {
                    const dataset = datasets.find(d => d.id.toString() === value)
                    setCurrentDataset(dataset)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {datasets.map((dataset) => (
                      <SelectItem key={dataset.id} value={dataset.id.toString()}>
                        {dataset.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={dashboardConfig.description}
                onChange={(e) => setDashboardConfig(prev => ({
                  ...prev,
                  description: e.target.value
                }))}
                placeholder="Describe what this dashboard shows..."
              />
            </div>
            <div>
              <p className="text-sm text-gray-600">
                Dataset: <Badge variant="secondary">{currentDataset.name}</Badge>
                {' '}({currentDataset.shape[0]} rows × {currentDataset.shape[1]} columns)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Main Builder Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Component Library */}
          <div className="lg:col-span-1">
            <ComponentLibrary
              componentTypes={componentTypes}
              onAddComponent={addComponent}
              currentDataset={currentDataset}
            />
          </div>

          {/* Dashboard Canvas */}
          <div className="lg:col-span-3">
            <DashboardCanvas
              dashboardConfig={dashboardConfig}
              onUpdateComponent={updateComponent}
              onRemoveComponent={removeComponent}
              selectedComponent={selectedComponent}
              onSelectComponent={setSelectedComponent}
              currentDataset={currentDataset}
            />
          </div>
        </div>

        {/* Dialogs */}
        {showTemplates && (
          <TemplateSelector
            templates={templates}
            onSelectTemplate={loadTemplate}
            onClose={() => setShowTemplates(false)}
          />
        )}

        {showAIPrompt && (
          <AIPromptDialog
            onGenerate={generateFromAI}
            onClose={() => setShowAIPrompt(false)}
            currentDataset={currentDataset}
          />
        )}
      </div>
    </DndProvider>
  )
}

export default DashboardBuilder

