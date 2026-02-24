import { useState, useCallback } from 'react'
import { useDrop } from 'react-dnd'
import { Responsive, WidthProvider } from 'react-grid-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Settings, 
  Trash2, 
  Move, 
  BarChart3, 
  LineChart, 
  PieChart, 
  Table, 
  CreditCard,
  Type,
  Scatter3D
} from 'lucide-react'
import ComponentConfigPanel from './ComponentConfigPanel'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

const ResponsiveGridLayout = WidthProvider(Responsive)

const DashboardCanvas = ({ 
  dashboardConfig, 
  onUpdateComponent, 
  onRemoveComponent, 
  selectedComponent,
  onSelectComponent,
  currentDataset 
}) => {
  const [showConfigPanel, setShowConfigPanel] = useState(false)

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'component',
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset()
      const canvasRect = document.getElementById('dashboard-canvas').getBoundingClientRect()
      
      // Calculate grid position based on drop location
      const x = Math.floor((offset.x - canvasRect.left) / (canvasRect.width / 12))
      const y = Math.floor((offset.y - canvasRect.top) / 60) // Approximate row height
      
      const position = {
        x: Math.max(0, Math.min(x, 8)), // Ensure within grid bounds
        y: Math.max(0, y),
        w: 4,
        h: 3
      }
      
      // Add component at drop position
      addComponentAtPosition(item.componentType, position)
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }))

  const addComponentAtPosition = (componentType, position) => {
    const newComponent = {
      id: `component_${Date.now()}`,
      type: componentType.type,
      position: position,
      config: {
        title: componentType.name,
        ...getDefaultConfig(componentType.type)
      }
    }

    onUpdateComponent(newComponent.id, newComponent)
    onSelectComponent(newComponent)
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
      },
      text_widget: {
        content: 'Add your text here...',
        fontSize: 'medium',
        alignment: 'left'
      }
    }
    return defaults[componentType] || {}
  }

  const handleLayoutChange = (layout) => {
    // Update component positions based on grid layout changes
    layout.forEach(item => {
      const component = dashboardConfig.layout.components.find(c => c.id === item.i)
      if (component) {
        onUpdateComponent(component.id, {
          position: {
            x: item.x,
            y: item.y,
            w: item.w,
            h: item.h
          }
        })
      }
    })
  }

  const getComponentIcon = (type) => {
    const icons = {
      'metric_card': CreditCard,
      'line_chart': LineChart,
      'bar_chart': BarChart3,
      'pie_chart': PieChart,
      'scatter_chart': Scatter3D,
      'data_table': Table,
      'text_widget': Type
    }
    return icons[type] || BarChart3
  }

  const renderComponent = (component) => {
    const Icon = getComponentIcon(component.type)
    const isSelected = selectedComponent?.id === component.id

    return (
      <Card 
        key={component.id}
        className={`h-full cursor-pointer transition-all ${
          isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
        }`}
        onClick={() => onSelectComponent(component)}
      >
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <Icon className="h-4 w-4 text-blue-600" />
              <span className="truncate">{component.config.title}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectComponent(component)
                  setShowConfigPanel(true)
                }}
                className="h-6 w-6 p-0"
              >
                <Settings className="h-3 w-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation()
                  onRemoveComponent(component.id)
                }}
                className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ComponentPreview component={component} currentDataset={currentDataset} />
        </CardContent>
      </Card>
    )
  }

  // Convert components to grid layout format
  const layoutItems = dashboardConfig.layout.components.map(component => ({
    i: component.id,
    x: component.position.x,
    y: component.position.y,
    w: component.position.w,
    h: component.position.h,
    minW: 2,
    minH: 2
  }))

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Dashboard Canvas</span>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">
                {dashboardConfig.layout.components.length} components
              </Badge>
              <Move className="h-4 w-4 text-gray-500" />
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            ref={drop}
            id="dashboard-canvas"
            className={`min-h-[600px] border-2 border-dashed rounded-lg transition-colors ${
              isOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
          >
            {dashboardConfig.layout.components.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Start Building Your Dashboard
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Drag components from the library or use the quick add buttons
                  </p>
                  <div className="flex space-x-2 justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addComponentAtPosition(
                        { type: 'metric_card', name: 'Metric Card' },
                        { x: 0, y: 0, w: 3, h: 2 }
                      )}
                    >
                      Add Metric
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addComponentAtPosition(
                        { type: 'bar_chart', name: 'Bar Chart' },
                        { x: 3, y: 0, w: 6, h: 4 }
                      )}
                    >
                      Add Chart
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <ResponsiveGridLayout
                className="layout"
                layouts={{ lg: layoutItems }}
                breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
                cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
                rowHeight={60}
                onLayoutChange={handleLayoutChange}
                isDraggable={true}
                isResizable={true}
                margin={[16, 16]}
                containerPadding={[16, 16]}
              >
                {dashboardConfig.layout.components.map(renderComponent)}
              </ResponsiveGridLayout>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Component Configuration Panel */}
      {showConfigPanel && selectedComponent && (
        <ComponentConfigPanel
          component={selectedComponent}
          currentDataset={currentDataset}
          onUpdateComponent={onUpdateComponent}
          onClose={() => setShowConfigPanel(false)}
        />
      )}
    </div>
  )
}

// Component Preview for showing placeholder content
const ComponentPreview = ({ component, currentDataset }) => {
  const { type, config } = component

  switch (type) {
    case 'metric_card':
      return (
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">123,456</div>
          <div className="text-sm text-gray-600">{config.metric_column || 'Metric'}</div>
        </div>
      )
    
    case 'line_chart':
    case 'bar_chart':
    case 'scatter_chart':
      return (
        <div className="flex items-center justify-center h-20 bg-gray-50 rounded">
          <BarChart3 className="h-8 w-8 text-gray-400" />
          <span className="ml-2 text-sm text-gray-600">
            {config.x_column || 'X'} vs {config.y_column || 'Y'}
          </span>
        </div>
      )
    
    case 'pie_chart':
      return (
        <div className="flex items-center justify-center h-20 bg-gray-50 rounded">
          <PieChart className="h-8 w-8 text-gray-400" />
          <span className="ml-2 text-sm text-gray-600">
            {config.x_column || 'Categories'}
          </span>
        </div>
      )
    
    case 'data_table':
      return (
        <div className="space-y-1">
          <div className="flex space-x-2">
            {(config.columns || []).slice(0, 3).map((col, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {col}
              </Badge>
            ))}
          </div>
          <div className="text-xs text-gray-600">
            {config.limit || 100} rows
          </div>
        </div>
      )
    
    case 'text_widget':
      return (
        <div className="text-sm text-gray-700">
          {config.content || 'Text content...'}
        </div>
      )
    
    default:
      return (
        <div className="flex items-center justify-center h-20 bg-gray-50 rounded">
          <span className="text-sm text-gray-600">Component Preview</span>
        </div>
      )
  }
}

export default DashboardCanvas

