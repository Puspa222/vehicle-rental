from langchain.tools import tool
import requests
import urllib3
from bs4 import BeautifulSoup

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

def extract_company_details(html_content: str):
    """
    Extracts structured company details from HTML response.
    
    Args:
        html_content: The HTML content to parse
        
    Returns:
        Dictionary containing extracted details or None if not found
    """
    soup=BeautifulSoup(html_content,"html.parser")

    table=soup.find("table",id=lambda x: x and "companyDetails" in x)
    if not table:
        return None 
    rows = table.find_all("tr")

    companies = []

    for row in rows:
        cols = row.find_all("td")

        if len(cols) < 8:
            continue

        companies.append({
            "s_no": cols[0].get_text(strip=True),
            "nepali_name": cols[1].get_text(strip=True),
            "english_name": cols[2].get_text(strip=True),
            "registration_number": cols[3].get_text(strip=True),
            "registration_date_bs": cols[4].get_text(strip=True),
            "company_type": cols[5].get_text(strip=True),
            "address": cols[6].get_text(strip=True),
            "recent_communication": cols[7].get_text(strip=True),
        })

    return companies

@tool
def search_company(cr_no: int) -> list[dict]:
    """Retrieves official company information from the Nepal Office of Company Registrar (OCR).

    Args:
        cr_no (int): Company registration number.

    Returns:
        list[dict]: List of company records with keys:
            nepali_name, english_name, registration_number,
            registration_date_bs, company_type, address, recent_communication.
        Returns an empty list if no company is found.

    Raises:
        Exception: If the OCR website is unreachable or ViewState cannot be fetched.
    """
    session = requests.Session()
    url = "https://application.ocr.gov.np/faces/CompanyDetails.jsp"
    response = session.get(url, verify=False)
    soup = BeautifulSoup(response.content, "html.parser")
    view_state_tag = soup.find("input", {"name": "javax.faces.ViewState"})
    if not view_state_tag:
        raise Exception("Could not fetch ViewState from OCR website")
    view_state = view_state_tag["value"]
    payload = {
        "j_id_jsp_826405674_6": "j_id_jsp_826405674_6",
        "j_id_jsp_826405674_6:registrationNumber": str(cr_no),
        "j_id_jsp_826405674_6:j_id_jsp_826405674_16": "Search",
        "javax.faces.ViewState": view_state,
    }
    result = session.post(url, data=payload, verify=False)
    companies = extract_company_details(result.text)
    return companies if companies is not None else []

