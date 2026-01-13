#define _WIN32_WINNT 0x0A00
#define WIN32_LEAN_AND_MEAN

#include "httplib.h"
#include <windows.h>

#include <iostream>
#include <thread>
#include <chrono>
#include <iomanip>

unsigned long long FileTimeToInt64(const FILETIME &ft)
{
    return (((unsigned long long)(ft.dwHighDateTime)) << 32) | ((unsigned long long)ft.dwLowDateTime);
}

unsigned long long pre_idleTime = 0;
unsigned long long pre_kernelTime = 0;
unsigned long long pre_userTime = 0;

double obtener_cpu_real()
{
    FILETIME idleTime, kernelTime, userTime;

    if (!GetSystemTimes(&idleTime, &kernelTime, &userTime))
    {
        return 0.0;
    }

    unsigned long long idle = FileTimeToInt64(idleTime);
    unsigned long long kernel = FileTimeToInt64(kernelTime);
    unsigned long long user = FileTimeToInt64(userTime);

    if (pre_idleTime == 0)
    {
        pre_idleTime = idle;
        pre_kernelTime = kernel;
        pre_userTime = user;
        return 0.0;
    }

    unsigned long long idl = idle - pre_idleTime;
    unsigned long long ker = kernel - pre_kernelTime;
    unsigned long long usr = user - pre_userTime;

    pre_idleTime = idle;
    pre_kernelTime = kernel;
    pre_userTime = user;

    unsigned long long sys = ker + usr;

    if (sys == 0)
        return 0.0;

    double porcentaje = ((double)(sys - idl) * 100.0) / (double)sys;

    if (porcentaje < 0)
        return 0.0;
    if (porcentaje > 100)
        return 100.0;

    return porcentaje;
}

double obtener_ram_real()
{
    MEMORYSTATUSEX memInfo;
    memInfo.dwLength = sizeof(MEMORYSTATUSEX);
    GlobalMemoryStatusEx(&memInfo);
    return (double)memInfo.dwMemoryLoad;
}

std::string crear_json(double cpu, double ram)
{
    std::stringstream ss;
    ss << std::fixed << std::setprecision(2);
    ss << "{\"cpu\": " << cpu << ", \"ram\": " << ram << "}";
    return ss.str();
}

int main()
{
    std::cout << "--- MONITOR DE SISTEMA REAL (WINDOWS) ---" << std::endl;
    std::cout << "Calibrando sensores de CPU (Espere 1 seg)..." << std::endl;

    obtener_cpu_real();
    std::this_thread::sleep_for(std::chrono::milliseconds(200));

    httplib::Client cli("localhost", 8000);
    cli.set_connection_timeout(5);

    while (true)
    {
        double cpu = obtener_cpu_real();
        double ram = obtener_ram_real();

        std::string cuerpo_json = crear_json(cpu, ram);

        std::cout << "[Real Hardware] CPU: " << std::fixed << std::setprecision(1) << cpu << "% | RAM: " << ram << "% -> ";

        auto res = cli.Post("/api/monitor/metricas/", cuerpo_json, "application/json");

        if (res && res->status == 200)
        {
            std::cout << "Enviado OK" << std::endl;
        }
        else
        {
            std::cout << "Error conexion (Servidor apagado?)" << std::endl;
        }

        std::this_thread::sleep_for(std::chrono::milliseconds(200));
    }

    return 0;
}