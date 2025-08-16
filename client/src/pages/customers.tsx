import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { User, Plus, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCustomerSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Customer } from "@shared/schema";
import { z } from "zod";

const customerFormSchema = insertCustomerSchema.extend({
  creditLimit: z.string().min(1, "Credit limit is required"),
});

type CustomerFormData = z.infer<typeof customerFormSchema>;

export default function Customers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [villageFilter, setVillageFilter] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  
  const { toast } = useToast();

  const { data: customers = [], isLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const createCustomerMutation = useMutation({
    mutationFn: async (data: CustomerFormData) => {
      const response = await apiRequest("POST", "/api/customers", {
        ...data,
        creditLimit: parseFloat(data.creditLimit),
        creditBalance: 0,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      setShowAddDialog(false);
      form.reset();
      toast({
        title: "Customer created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create customer",
        variant: "destructive",
      });
    },
  });

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      village: "",
      cnic: "",
      creditLimit: "0",
    },
  });

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = 
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.phone && customer.phone.includes(searchTerm)) ||
      (customer.village && customer.village.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesVillage = !villageFilter || customer.village === villageFilter;
    
    return matchesSearch && matchesVillage;
  });

  const villages = [...new Set(customers.map(c => c.village).filter(Boolean))];

  const onSubmit = (data: CustomerFormData) => {
    createCustomerMutation.mutate(data);
  };

  const getCreditUtilization = (customer: Customer) => {
    const creditLimit = parseFloat(customer.creditLimit);
    const creditBalance = parseFloat(customer.creditBalance);
    if (creditLimit === 0) return 0;
    return (creditBalance / creditLimit) * 100;
  };

  const getCreditStatus = (customer: Customer) => {
    const utilization = getCreditUtilization(customer);
    if (utilization === 0) return { label: "No Credit", variant: "secondary" as const };
    if (utilization < 50) return { label: "Good", variant: "default" as const };
    if (utilization < 80) return { label: "Warning", variant: "secondary" as const };
    return { label: "Critical", variant: "destructive" as const };
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Customer Management" />
      
      <main className="flex-1 overflow-auto p-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Customer Management</CardTitle>
                <p className="text-slate-600">Manage farmer customers and credit accounts</p>
              </div>
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-customer">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Customer
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Customer</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Customer Name</FormLabel>
                            <FormControl>
                              <Input {...field} data-testid="input-customer-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input {...field} type="tel" placeholder="+92300-1234567" data-testid="input-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="village"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Village</FormLabel>
                            <FormControl>
                              <Input {...field} data-testid="input-village" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="cnic"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>CNIC (Optional)</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="12345-1234567-1" data-testid="input-cnic" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="creditLimit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Credit Limit (₨)</FormLabel>
                            <FormControl>
                              <Input {...field} type="number" step="0.01" data-testid="input-credit-limit" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex space-x-2 pt-4">
                        <Button 
                          type="submit" 
                          className="flex-1" 
                          disabled={createCustomerMutation.isPending}
                          data-testid="button-submit-customer"
                        >
                          {createCustomerMutation.isPending ? "Creating..." : "Create Customer"}
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setShowAddDialog(false)}
                          data-testid="button-cancel"
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6">
              <select 
                className="px-3 py-2 border border-slate-300 rounded-lg"
                value={villageFilter}
                onChange={(e) => setVillageFilter(e.target.value)}
                data-testid="filter-village"
              >
                <option value="">All Villages</option>
                {villages.map(village => (
                  <option key={village} value={village}>
                    {village}
                  </option>
                ))}
              </select>
              
              <Input
                type="search"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 min-w-48"
                data-testid="search-customers"
              />
            </div>
            
            {/* Customer Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                <div className="col-span-full text-center py-8 text-slate-500">
                  Loading customers...
                </div>
              ) : filteredCustomers.length === 0 ? (
                <div className="col-span-full text-center py-8 text-slate-500">
                  No customers found
                </div>
              ) : (
                filteredCustomers.map((customer) => {
                  const creditUtilization = getCreditUtilization(customer);
                  const creditStatus = getCreditStatus(customer);
                  
                  return (
                    <Card key={customer.id} className="hover:border-primary hover:shadow-md transition-all">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                              <User className="h-6 w-6 text-slate-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-slate-800" data-testid={`customer-name-${customer.id}`}>
                                {customer.name}
                              </h3>
                              <p className="text-sm text-slate-500">{customer.village}</p>
                            </div>
                          </div>
                          <Badge variant={customer.isActive ? "default" : "secondary"}>
                            {customer.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-600">Credit Limit</span>
                            <span className="font-medium text-slate-800" data-testid={`customer-credit-limit-${customer.id}`}>
                              ₨ {parseFloat(customer.creditLimit).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-600">Outstanding</span>
                            <span className="font-medium text-red-600" data-testid={`customer-credit-balance-${customer.id}`}>
                              ₨ {parseFloat(customer.creditBalance).toLocaleString()}
                            </span>
                          </div>
                          {customer.phone && (
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-slate-600">Phone</span>
                              <span className="text-sm text-slate-500">{customer.phone}</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Credit utilization progress bar */}
                        <div className="mt-4">
                          <div className="flex justify-between text-xs text-slate-600 mb-1">
                            <span>Credit Used</span>
                            <span>{creditUtilization.toFixed(1)}%</span>
                          </div>
                          <Progress value={creditUtilization} className="h-2" />
                        </div>
                        
                        <div className="flex space-x-2 mt-4">
                          <Button className="flex-1" variant="outline" data-testid={`button-view-customer-${customer.id}`}>
                            View Details
                          </Button>
                          {customer.phone && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => window.open(`tel:${customer.phone}`)}
                              data-testid={`button-call-customer-${customer.id}`}
                            >
                              <Phone className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
