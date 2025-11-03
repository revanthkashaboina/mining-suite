import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Truck, AlertTriangle, Fuel } from "lucide-react"

export function DashboardOverview() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Production Overview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Daily Production</CardTitle>
          <Truck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">2,847 tons</div>
          <p className="text-xs text-muted-foreground">+12% from yesterday</p>
          <Progress value={85} className="mt-2" />
        </CardContent>
      </Card>

      {/* Active Vehicles */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Vehicles</CardTitle>
          <Truck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">24/28</div>
          <p className="text-xs text-muted-foreground">4 under maintenance</p>
          <div className="flex gap-1 mt-2">
            <Badge variant="outline" className="text-xs text-foreground">
              Tippers: 18
            </Badge>
            <Badge variant="outline" className="text-xs text-foreground">
              Excavators: 6
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Fuel Efficiency */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Fuel Efficiency</CardTitle>
          <Fuel className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">4.2 L/ton</div>
          <p className="text-xs text-muted-foreground">-5% from last week</p>
          <Progress value={78} className="mt-2" />
        </CardContent>
      </Card>

      {/* Safety Alerts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Safety Status</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">Good</div>
          <p className="text-xs text-muted-foreground">2 pending inspections</p>
          <Badge variant="outline" className="mt-2 text-xs">
            15 days incident-free
          </Badge>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card className="col-span-full lg:col-span-2">
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
          <CardDescription>Latest updates from mining operations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">Production target achieved at Site Alpha</p>
              <p className="text-xs text-muted-foreground">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">Excavator EX-001 scheduled for maintenance</p>
              <p className="text-xs text-muted-foreground">4 hours ago</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">New fuel delivery received - 5000L</p>
              <p className="text-xs text-muted-foreground">6 hours ago</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card className="col-span-full lg:col-span-2">
        <CardHeader>
          <CardTitle>Quick Statistics</CardTitle>
          <CardDescription>Key performance indicators</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Monthly Production</span>
            <span className="text-sm font-bold">78,450 tons</span>
          </div>
          <Progress value={78} />

          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Equipment Utilization</span>
            <span className="text-sm font-bold">86%</span>
          </div>
          <Progress value={86} />

          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Cost per Ton</span>
            <span className="text-sm font-bold">₹245</span>
          </div>
          <Progress value={65} />
        </CardContent>
      </Card>
    </div>
  )
}
