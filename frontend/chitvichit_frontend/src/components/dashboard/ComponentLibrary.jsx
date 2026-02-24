import { useDrag } from 'react-dnd'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  Table, 
  CreditCard, 
  Filter, 
  Type,
  Scatter3D,
  Plus
} from 'lucide-react'

const ComponentLibrary = ({ componentTypes, onAddComponent, currentDataset }) => {
  const getComponentIcon = (type) => {
    const icons = {
      'metric_card': CreditCard,
      'line_chart': LineChart,
      'bar_chart': BarChart3,
      'pie_chart': PieChart,
      'scatter_chart': Scatter3D,
      'data_table': Table,
      'filter_panel': Filter,
      'text_widget': Type
    }
    return icons[type] || BarChart3
  }

  const DraggableComponent = ({ componentType }) => {
    const [{ isDragging }, drag] = useDrag(() => ({
      type: 'component',
      item: { componentType },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }))

    const Icon = getComponentIcon(componentType.type)

    return (
      <div
        ref={drag}
        className={`p-3 border rounded-lg cursor-move transition-all hover:shadow-md ${
          isDragging ? 'opacity-50' : 'opacity-100'
        }`}
      >
        <div className="flex items-center space-x-2 mb-2">
          <Icon className="h-4 w-4 text-blue-600" />
          <span className="font-medium text-sm">{componentType.name}</span>
        </div>
        <p className="text-xs text-gray-600 mb-2">{componentType.description}</p>
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-xs">
            {componentType.category}
          </Badge>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onAddComponent(componentType)}
            className="h-6 w-6 p-0"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>
    )
  }

  const groupedComponents = componentTypes.reduce((groups, component) => {
    const category = component.category || 'Other'
    if (!groups[category]) {
      groups[category] = []
    }
    groups[category].push(component)
    return groups
  }, {})

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Plus className="h-5 w-5" />
          <span>Components</span>
        </CardTitle>
        <CardDescription>
          Drag components to the canvas or click + to add
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(groupedComponents).map(([category, components]) => (
          <div key={category}>
            <h4 className="font-medium text-sm text-gray-700 mb-2">{category}</h4>
            <div className="space-y-2">
              {components.map((componentType) => (
                <DraggableComponent
                  key={componentType.type}
                  componentType={componentType}
                />
              ))}
            </div>
          </div>
        ))}

        {componentTypes.length === 0 && (
          <div className="text-center py-4">
            <p className="text-sm text-gray-500">Loading components...</p>
          </div>
        )}

        {/* Quick Add Section */}
        <div className="border-t pt-4">
          <h4 className="font-medium text-sm text-gray-700 mb-2">Quick Add</h4>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddComponent({ type: 'metric_card', name: 'Metric Card' })}
              className="flex items-center space-x-1"
            >
              <CreditCard className="h-3 w-3" />
              <span className="text-xs">Metric</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddComponent({ type: 'bar_chart', name: 'Bar Chart' })}
              className="flex items-center space-x-1"
            >
              <BarChart3 className="h-3 w-3" />
              <span className="text-xs">Chart</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddComponent({ type: 'data_table', name: 'Data Table' })}
              className="flex items-center space-x-1"
            >
              <Table className="h-3 w-3" />
              <span className="text-xs">Table</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddComponent({ type: 'text_widget', name: 'Text Widget' })}
              className="flex items-center space-x-1"
            >
              <Type className="h-3 w-3" />
              <span className="text-xs">Text</span>
            </Button>
          </div>
        </div>

        {/* Dataset Info */}
        {currentDataset && (
          <div className="border-t pt-4">
            <h4 className="font-medium text-sm text-gray-700 mb-2">Current Dataset</h4>
            <div className="space-y-2">
              <p className="text-xs text-gray-600">{currentDataset.name}</p>
              <p className="text-xs text-gray-500">
                {currentDataset.shape[0]} rows × {currentDataset.shape[1]} columns
              </p>
              <div className="flex flex-wrap gap-1">
                {currentDataset.columns.slice(0, 3).map((column) => (
                  <Badge key={column} variant="outline" className="text-xs">
                    {column}
                  </Badge>
                ))}
                {currentDataset.columns.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{currentDataset.columns.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default ComponentLibrary

